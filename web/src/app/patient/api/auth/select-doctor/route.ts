import { patientSession } from "@/apps/patient/server/session";

export const POST = patientSession.exchange("select-doctor");
