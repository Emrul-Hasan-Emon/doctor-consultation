import { Badge, type Tone } from "@/shared/ui/badge";
import type { AppointmentStatus } from "@/shared/lib/types";

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "In progress",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No show",
};

const STATUS_TONE: Record<AppointmentStatus, Tone> = {
  PENDING: "amber",
  CONFIRMED: "blue",
  IN_PROGRESS: "teal",
  ON_HOLD: "violet",
  COMPLETED: "green",
  CANCELLED: "red",
  NO_SHOW: "gray",
};

export const StatusBadge = ({ status }: { status: AppointmentStatus }) => (
  <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
);
