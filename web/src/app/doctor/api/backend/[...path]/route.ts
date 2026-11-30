import { doctorSession } from "@/apps/doctor/server/session";

const handler = doctorSession.proxy;

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};
