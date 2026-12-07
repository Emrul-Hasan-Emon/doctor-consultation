export type ActivityArea =
  | "appointments"
  | "sign_in"
  | "prescriptions"
  | "people"
  | "clinic"
  | "catalog";

export type ActorType = "ADMIN" | "DOCTOR" | "DOCTOR_STAFF" | "PATIENT";

export interface ActivityItem {
  id: number;
  at: string;
  actor: { type: ActorType; id: number; name: string | null };
  onBehalfOfDoctorId: number | null;
  action: string;
  label: string;
  detail: string | null;
  entityType: string;
  entityId: number;
  ip: string | null;
  changes: Record<string, unknown> | null;
  appointment: {
    id: number;
    date: string;
    startTime: string;
    patientId: number;
    patientName: string | null;
    doctorId: number;
    doctorName: string | null;
  } | null;
}

export const AREA_LABEL: Record<ActivityArea, string> = {
  appointments: "Appointments",
  sign_in: "Sign in",
  prescriptions: "Prescriptions",
  people: "Doctors, staff and patients",
  clinic: "Chambers and schedules",
  catalog: "Catalog",
};

export const ACTOR_LABEL: Record<ActorType, string> = {
  ADMIN: "Admin",
  DOCTOR: "Doctor",
  DOCTOR_STAFF: "Staff",
  PATIENT: "Patient",
};

/** The query the activity screens send. */
export type ActivityQuery = {
  page?: number;
  limit?: number;
  area?: string;
  entityType?: string;
  entityId?: number | string;
  action?: string;
  actorType?: string;
  from?: string;
  to?: string;
  search?: string;
  doctorId?: number | string;
};
