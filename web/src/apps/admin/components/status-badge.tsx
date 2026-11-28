import { Badge, type Tone } from "@/shared/ui/badge";
import type { AppointmentStatus } from "@/apps/admin/lib/types";

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No show",
};

const STATUS_TONE: Record<AppointmentStatus, Tone> = {
  SCHEDULED: "blue",
  COMPLETED: "green",
  CANCELLED: "red",
  NO_SHOW: "amber",
};

export const StatusBadge = ({ status }: { status: AppointmentStatus }) => (
  <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
);
