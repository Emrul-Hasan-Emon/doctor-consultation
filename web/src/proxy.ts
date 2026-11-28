import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminSession } from "@/apps/admin/server/session";

/**
 * Next allows one proxy per project, so this file only passes each request to
 * the gate of the portal it belongs to. Doctor and patient get their own gate
 * here when their sign-in exists.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return adminSession.gate(request);
  }
  return NextResponse.next();
}

// The portal's own /api routes check the session themselves.
export const config = { matcher: ["/admin", "/admin/((?!api/).*)"] };
