export type Query = Record<
  string,
  string | number | boolean | null | undefined
>;

export class ApiError extends Error {
  constructor(
    public status: number,
    /** Always at least one message. Validation errors can have several. */
    public messages: string[],
  ) {
    super(messages[0]);
  }
}

function toSearch(query?: Query) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Query;
  signal?: AbortSignal;
}

/** A portal's `api` function, for screens shared between portals. */
export type Api = ReturnType<typeof createApi>["api"];

/**
 * A portal's client for the backend, through its own same-origin proxy.
 * `basePath` is that proxy, `loginPath` is where a lost session goes.
 */
export function createApi({
  basePath,
  loginPath,
}: {
  basePath: string;
  loginPath: string;
}) {
  /** `path` is relative to /api, e.g. `admin/doctor` or `auth/admin/me`. */
  async function api<T>(path: string, opts: Options = {}): Promise<T> {
    const res = await fetch(`${basePath}/${path}${toSearch(opts.query)}`, {
      method: opts.method ?? "GET",
      // A FormData body sets its own multipart content type.
      headers:
        opts.body !== undefined && !(opts.body instanceof FormData)
          ? { "content-type": "application/json" }
          : undefined,
      body:
        opts.body instanceof FormData
          ? opts.body
          : opts.body !== undefined
            ? JSON.stringify(opts.body)
            : undefined,
      signal: opts.signal,
    });

    if (res.status === 401 && typeof window !== "undefined") {
      const next = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      // Full reload on purpose: clears all client state when the session is gone.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `${loginPath}?next=${next}`;
      throw new ApiError(401, ["Session expired"]);
    }
    if (res.status === 204) return undefined as T;

    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const raw = (data as { message?: string | string[] } | null)?.message;
      const messages = Array.isArray(raw)
        ? raw
        : [raw ?? `Request failed (${res.status})`];
      throw new ApiError(res.status, messages);
    }
    return data as T;
  }

  /** Sends one image to an upload endpoint. */
  function uploadImage<T>(path: string, file: File): Promise<T> {
    const body = new FormData();
    body.append("file", file);
    return api<T>(path, { method: "POST", body });
  }

  return { api, uploadImage };
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.messages.join(". ");
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}
