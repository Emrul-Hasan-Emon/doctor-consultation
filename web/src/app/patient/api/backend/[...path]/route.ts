import { patientSession } from "@/apps/patient/server/session";

const handler = patientSession.proxy;

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};
