import { createSession } from "@/shared/server/session";

/** The doctor portal's sign-in. Server only. */
export const doctorSession = createSession({
  basePath: "/doctor",
  cookiePrefix: "dc_doctor",
  authPath: "auth/doctor",
  roles: { DOCTOR: "auth/doctor", STAFF: "auth/doctor-staff" },
  allows: (path) =>
    path[0] === "doctor" ||
    (path[0] === "auth" && path[1] === "doctor" && path[2] === "session"),
});
