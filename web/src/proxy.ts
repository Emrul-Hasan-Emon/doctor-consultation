import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminSession } from "@/apps/admin/server/session";
import { doctorSession } from "@/apps/doctor/server/session";
import { patientSession } from "@/apps/patient/server/session";

const PORTALS = {
  "/admin": adminSession,
  "/doctor": doctorSession,
  "/patient": patientSession,
};

/**
 * Next allows one proxy per project, so this file only passes each request to
 * the gate of the portal it belongs to.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  for (const [prefix, session] of Object.entries(PORTALS)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return session.gate(request);
    }
  }
  return NextResponse.next();
}

// Each portal's own /api routes check the session themselves.
export const config = {
  matcher: [
    "/admin",
    "/admin/((?!api/).*)",
    "/doctor",
    "/doctor/((?!api/).*)",
    "/patient",
    "/patient/((?!api/).*)",
  ],
};
