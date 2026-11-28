import { adminSession } from "@/apps/admin/server/session";

const handler = adminSession.proxy;

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};
