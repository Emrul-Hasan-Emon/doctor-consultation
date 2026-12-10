import { Badge } from "@/shared/ui/badge";
import {
  PAYMENT_STATUS_LABEL,
  PAYMENT_STATUS_TONE,
  type PaymentStatus,
} from "./types";

export const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => (
  <Badge tone={PAYMENT_STATUS_TONE[status]}>
    {PAYMENT_STATUS_LABEL[status]}
  </Badge>
);
