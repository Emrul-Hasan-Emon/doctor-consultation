import type { AppointmentStatus } from "@/shared/lib/types";

/** The statuses a person can move an appointment to (cancelling has its own call). */
export type ChangeableStatus = Extract<
  AppointmentStatus,
  "CONFIRMED" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "NO_SHOW"
>;

/** Not started yet: can be confirmed, moved or cancelled. */
export const isOpen = (status: AppointmentStatus) =>
  status === "PENDING" || status === "CONFIRMED";

/** The consultation has started and is not finished. */
export const isOngoing = (status: AppointmentStatus) =>
  status === "IN_PROGRESS" || status === "ON_HOLD";

export const CHANGE_DONE: Record<ChangeableStatus, string> = {
  CONFIRMED: "Appointment confirmed",
  IN_PROGRESS: "Consultation in progress",
  ON_HOLD: "Consultation put on hold",
  COMPLETED: "Marked as completed",
  NO_SHOW: "Marked as no-show",
};
