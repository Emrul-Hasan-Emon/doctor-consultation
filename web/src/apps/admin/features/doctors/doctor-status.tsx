import { Badge } from "@/shared/ui/badge";
import type { DoctorStatus } from "@/apps/admin/lib/types";

export const DOCTOR_STATUS = {
  PENDING: { label: "Pending", tone: "amber" },
  APPROVED: { label: "Approved", tone: "green" },
  REJECTED: { label: "Rejected", tone: "red" },
  SUSPENDED: { label: "Suspended", tone: "red" },
} as const;

export const DoctorStatusBadge = ({ status }: { status: DoctorStatus }) => (
  <Badge tone={DOCTOR_STATUS[status].tone}>{DOCTOR_STATUS[status].label}</Badge>
);
