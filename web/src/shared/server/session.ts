/**
 * Server-only sign-in for one portal: its own cookies, login, logout, page gate
 * and same-origin proxy to the backend. Each portal calls this once, so a
 * session of one portal means nothing to another.
 */
import { NextRequest, NextResponse } from "next/server";

export const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:3001";

interface Tokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface Config {
  /** URL prefix of the portal, e.g. `/admin`. Its cookies are limited to it. */
  basePath: string;
  /** Prefix of the cookie names, unique per portal. */
  cookiePrefix: string;
  /** Backend auth routes under /api, e.g. `auth/admin`. */
  authPath: string;
  /**
   * For a portal that two kinds of account use: the auth routes of each, by
   * the `role` sent at sign in. `authPath` serves when none is sent.
   */
  roles?: Record<string, string>;
  /** The backend route that signs in, under the auth route. Default `login`. */
  loginRoute?: string;
  /** Which backend paths (under /api) the portal's proxy may call. */
  allows: (path: string[]) => boolean;
}

/**
 * Tells the API who the real caller is, for rate limits and session records.
 * Only the last X-Forwarded-For entry is passed on: the one added by the proxy
 * nearest to us (Next fills in the socket address when there is none). Earlier
 * entries are whatever the client sent. Production needs a reverse proxy in
 * front of Next, otherwise a client can still choose this value.
 */
function clientHeaders(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {
    "user-agent": headers.get("user-agent") ?? "",
  };
  const ip = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  if (ip) out["x-forwarded-for"] = ip;
  return out;
}

export function createSession({
  basePath,
  cookiePrefix,
  authPath,
  roles,
  loginRoute = "login",
  allows,
}: Config) {
  const ACCESS = `${cookiePrefix}_at`;
  const REFRESH = `${cookiePrefix}_rt`;
  const ROLE = `${cookiePrefix}_role`;
  const loginPath = `${basePath}/login`;
  const backend = (path: string) => `${BACKEND_URL}/api/${path}`;
  const authOf = (role: string | undefined) =>
    (role && roles && Object.hasOwn(roles, role) && roles[role]) || authPath;

  const cookie = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: basePath,
  };

  function setCookies(res: NextResponse, t: Tokens) {
    res.cookies.set(ACCESS, t.accessToken, {
      ...cookie,
      maxAge: t.expiresIn,
    });
    res.cookies.set(REFRESH, t.refreshToken, {
      ...cookie,
      maxAge: 30 * 24 * 60 * 60,
    });
  }

  function clearCookies(res: NextResponse) {
    // A cookie is only removed when the path matches the one it was set with.
    res.cookies.delete({ name: ACCESS, path: basePath });
    res.cookies.delete({ name: REFRESH, path: basePath });
    if (roles) res.cookies.delete({ name: ROLE, path: basePath });
  }

  /**
   * Refresh tokens rotate, so parallel requests with an expired access token
   * must share one refresh call or the second one would fail and log them out.
   */
  const inflight = new Map<string, Promise<Tokens | null>>();

  function refreshSession(
    refreshToken: string,
    client: Record<string, string>,
    auth: string,
  ): Promise<Tokens | null> {
    const existing = inflight.get(refreshToken);
    if (existing) return existing;
    const p = fetch(backend(`${auth}/refresh`), {
      method: "POST",
      headers: { ...client, "content-type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    })
      .then(async (res) => (res.ok ? ((await res.json()) as Tokens) : null))
      .catch(() => null)
      .finally(() => setTimeout(() => inflight.delete(refreshToken), 10_000));
    inflight.set(refreshToken, p);
    return p;
  }

  /** Cheap gate: no session cookie, no pages. The API enforces real auth. */
  function gate(request: NextRequest): NextResponse {
    const { pathname, search } = request.nextUrl;
    const hasSession =
      request.cookies.has(ACCESS) || request.cookies.has(REFRESH);

    if (pathname === loginPath) {
      return hasSession
        ? NextResponse.redirect(new URL(basePath, request.url))
        : NextResponse.next();
    }
    if (!hasSession) {
      const url = new URL(loginPath, request.url);
      url.searchParams.set("next", pathname + search);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  async function login(req: NextRequest) {
    let body = await req.text();
    let role: string | undefined;
    if (roles) {
      // The role picks the backend route; it is not part of what is sent on.
      const { role: sent, ...rest } = JSON.parse(body || "{}") as {
        role?: string;
      };
      role = sent;
      body = JSON.stringify(rest);
    }
    const res = await fetch(backend(`${authOf(role)}/${loginRoute}`), {
      method: "POST",
      headers: {
        ...clientHeaders(req.headers),
        "content-type": "application/json",
      },
      body,
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return NextResponse.json(data, { status: res.status });

    const { user, ...tokens } = data as { user: unknown } & Tokens;
    const out = NextResponse.json({ user });
    setCookies(out, tokens);
    if (roles) {
      out.cookies.set(ROLE, role ?? "", {
        ...cookie,
        maxAge: 30 * 24 * 60 * 60,
      });
    }
    return out;
  }

  async function logout(req: NextRequest) {
    const access = req.cookies.get(ACCESS)?.value;
    const refresh = req.cookies.get(REFRESH)?.value;
    if (access && refresh) {
      await fetch(backend(`${authOf(req.cookies.get(ROLE)?.value)}/logout`), {
        method: "POST",
        headers: {
          ...clientHeaders(req.headers),
          "content-type": "application/json",
          authorization: `Bearer ${access}`,
        },
        body: JSON.stringify({ refreshToken: refresh }),
        cache: "no-store",
      }).catch(() => undefined);
    }
    const out = new NextResponse(null, { status: 204 });
    clearCookies(out);
    return out;
  }

  /**
   * Same-origin proxy to the backend. The browser never sees a token: it is
   * read from an httpOnly cookie here and sent as a bearer header. Expired
   * access tokens are refreshed once and the request is retried.
   */
  async function proxyRequest(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> },
  ) {
    const { path } = await ctx.params;
    if (!allows(path))
      return NextResponse.json({ message: "Not found" }, { status: 404 });

    const target = `${backend(path.join("/"))}${req.nextUrl.search}`;
    const body =
      req.method === "GET" || req.method === "HEAD"
        ? undefined
        : await req.arrayBuffer();

    const client = clientHeaders(req.headers);
    const call = (token: string | undefined) =>
      fetch(target, {
        method: req.method,
        headers: {
          ...client,
          ...(body
            ? {
                "content-type":
                  req.headers.get("content-type") ?? "application/json",
              }
            : {}),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body,
        cache: "no-store",
      });

    const access = req.cookies.get(ACCESS)?.value;
    const refresh = req.cookies.get(REFRESH)?.value;

    // Without any cookie the call still goes through: a few routes, like asking
    // for a sign-in code, need no session, and the others answer 401 themselves.
    let res = access || !refresh ? await call(access) : undefined;
    let renewed: Tokens | null = null;
    if ((!res || res.status === 401) && refresh) {
      renewed = await refreshSession(
        refresh,
        client,
        authOf(req.cookies.get(ROLE)?.value),
      );
      if (renewed) res = await call(renewed.accessToken);
    }
    res ??= new Response(
      JSON.stringify({ statusCode: 401, message: "Unauthorized" }),
      { status: 401, headers: { "content-type": "application/json" } },
    );

    const payload = res.status === 204 ? null : await res.arrayBuffer();
    const out = new NextResponse(payload, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
    if (renewed) setCookies(out, renewed);
    else if (res.status === 401) clearCookies(out);
    return out;
  }

  /**
   * A signed-in call to an auth route that swaps the tokens, such as choosing
   * a doctor. The refresh token is added from its cookie, so the browser never
   * holds it, and the new tokens replace the cookies.
   */
  function exchange(route: string) {
    return async (req: NextRequest) => {
      const client = clientHeaders(req.headers);
      let access = req.cookies.get(ACCESS)?.value;
      let refresh = req.cookies.get(REFRESH)?.value;
      if (!refresh) {
        return NextResponse.json(
          { statusCode: 401, message: "Unauthorized" },
          { status: 401 },
        );
      }
      const sent = JSON.parse((await req.text()) || "{}") as object;
      const call = () =>
        fetch(backend(`${authPath}/${route}`), {
          method: "POST",
          headers: {
            ...client,
            "content-type": "application/json",
            ...(access ? { authorization: `Bearer ${access}` } : {}),
          },
          body: JSON.stringify({ ...sent, refreshToken: refresh }),
          cache: "no-store",
        });
      let res = access ? await call() : undefined;
      if (!res || res.status === 401) {
        const renewed = await refreshSession(refresh, client, authPath);
        if (renewed) {
          access = renewed.accessToken;
          refresh = renewed.refreshToken;
          res = await call();
        }
      }
      if (!res) {
        const out = NextResponse.json(
          { statusCode: 401, message: "Unauthorized" },
          { status: 401 },
        );
        clearCookies(out);
        return out;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return NextResponse.json(data, { status: res.status });
      const { user, ...tokens } = data as { user: unknown } & Tokens;
      const out = NextResponse.json({ user });
      setCookies(out, tokens);
      return out;
    };
  }

  return { gate, login, logout, proxy: proxyRequest, exchange };
}
