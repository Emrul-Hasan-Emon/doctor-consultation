import { createSession } from "@/shared/server/session";

/** The admin portal's sign-in. Server only. */
export const adminSession = createSession({
  basePath: "/admin",
  cookiePrefix: "dc_admin",
  authPath: "auth/admin",
  allows: (path) =>
    path[0] === "admin" ||
    (path[0] === "auth" &&
      path[1] === "admin" &&
      (path[2] === "me" || path[2] === "change-password")),
});
