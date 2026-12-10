import type { Tone } from "@/shared/ui/badge";
import type { AppointmentStatus, ChamberType } from "@/shared/lib/types";

export type PaymentStatus = "DUE" | "PAID" | "REFUND_DUE";
export type PaymentMethod = "CASH" | "MFS" | "BANK" | "CARD";
export type ChamberPaymentMode =
  "CASH_ONLY" | "CASH_OR_ADVANCE" | "ADVANCE_ONLY";
export type PaymentEvent =
  | "CREATED"
  | "MARKED_PAID"
  | "REVERTED_TO_DUE"
  | "GATEWAY_INITIATED"
  | "GATEWAY_PAID"
  | "GATEWAY_FAILED"
  | "GATEWAY_DUPLICATE"
  | "REFUND_DUE"
  | "EXPIRED";

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  DUE: "Due",
  PAID: "Paid",
  REFUND_DUE: "Refund due",
};
export const PAYMENT_STATUS_TONE: Record<PaymentStatus, Tone> = {
  DUE: "amber",
  PAID: "green",
  REFUND_DUE: "red",
};
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  CASH: "Cash at the chamber",
  MFS: "Mobile wallet",
  BANK: "Bank",
  CARD: "Card",
};
export const PAYMENT_MODE_LABEL: Record<ChamberPaymentMode, string> = {
  CASH_ONLY: "Cash only",
  CASH_OR_ADVANCE: "Cash or pay in advance",
  ADVANCE_ONLY: "Advance payment required",
};
export const PAYMENT_MODE_HINT: Record<ChamberPaymentMode, string> = {
  CASH_ONLY: "Patients pay at the chamber.",
  CASH_OR_ADVANCE:
    "Patients pay at the chamber, or online in advance if they prefer.",
  ADVANCE_ONLY:
    "A patient must pay online soon after booking, or the booking is cancelled.",
};
export const PAYMENT_EVENT_LABEL: Record<PaymentEvent, string> = {
  CREATED: "Payment created",
  MARKED_PAID: "Marked as paid",
  REVERTED_TO_DUE: "Taken back to due",
  GATEWAY_INITIATED: "Online payment started",
  GATEWAY_PAID: "Paid online",
  GATEWAY_FAILED: "Online payment failed",
  GATEWAY_DUPLICATE: "Gateway reported again",
  REFUND_DUE: "Refund due",
  EXPIRED: "Not paid in time",
};

export interface GatewayChoice {
  id: number;
  name: string;
  slug: string;
  iconUrl: string | null;
  description: string | null;
}

export interface PaymentLog {
  id: number;
  event: PaymentEvent;
  previousStatus: PaymentStatus | null;
  currentStatus: PaymentStatus;
  actorType: "ADMIN" | "DOCTOR" | "DOCTOR_STAFF" | "PATIENT" | null;
  actorName: string | null;
  gatewayName: string | null;
  gatewayReference: string | null;
  notes: string | null;
  attachmentUrl: string | null;
  /** The admin only: what was sent to the gateway and what came back. */
  payload?: Record<string, unknown> | null;
  response?: Record<string, unknown> | null;
  createdAt: string;
}

export interface PaymentView {
  id: number;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod | null;
  gateway: GatewayChoice | null;
  transactionId: string | null;
  payerInfo: Record<string, unknown> | null;
  paidAt: string | null;
  holdExpiresAt: string | null;
  canPayOnline: boolean;
  canManage: boolean;
  history: PaymentLog[];
}

export interface PaymentListItem {
  id: number;
  appointmentId: number;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod | null;
  gatewayName: string | null;
  transactionId: string | null;
  paidAt: string | null;
  createdAt: string;
  appointmentDate: string;
  slotStartTime: string;
  slotNumber: number;
  appointmentStatus: AppointmentStatus;
  patientId: number;
  patientName: string;
  patientMobile: string;
  doctorId: number;
  doctorName: string;
  chamberId: number;
  chamberName: string;
  chamberType: ChamberType;
}

export interface PayStart {
  reference: string;
  amount: number;
  gateway: GatewayChoice;
  sandbox: boolean;
  redirectUrl: string | null;
}
