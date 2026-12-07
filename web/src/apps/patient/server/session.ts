import { createSession } from "@/shared/server/session";

/** The patient portal's sign-in (mobile and code). Server only. */
export const patientSession = createSession({
  basePath: "/patient",
  cookiePrefix: "dc_patient",
  authPath: "auth/patient",
  loginRoute: "otp/verify",
  allows: (path) =>
    path[0] === "patient" ||
    (path[0] === "auth" &&
      path[1] === "patient" &&
      ((path[2] === "session" && path.length === 3) ||
        (path[2] === "otp" && path[3] === "request" && path.length === 4))),
});
