import type { VisitKind, WindowUnit } from "@/shared/chamber/fee-rules";
import { windowText } from "@/shared/chamber/fee-rules";
import { formatMoney } from "@/shared/lib/format";

export const VISIT_LABEL: Record<VisitKind, string> = {
  CONSULTATION: "Consultation",
  REPORT: "Report show",
};

export interface ListCounts {
  capacity: number;
  booked: number;
  remaining: number;
}

/** A turn's own counts, and those of its report show list where it keeps one. */
export type TurnCounts = ListCounts & { report: ListCounts | null };

/** The counts of the list a visit of this type takes its serial from. */
export const listOf = (turn: TurnCounts, kind: VisitKind | null): ListCounts =>
  kind === "REPORT" && turn.report ? turn.report : turn;

export const serialText = (a: { slotNumber: number; reportSerial: boolean }) =>
  `${a.reportSerial ? "report serial" : "serial"} ${a.slotNumber}`;

export interface VisitQuote {
  allowed: boolean;
  fee: number | null;
  /** The time frame that sets the fee; null: standard or free. */
  window: { value: number; unit: WindowUnit } | null;
  reason: string | null;
}

export interface AppointmentQuote {
  date: string;
  standardFee: number;
  lastConsultation: { appointmentId: number; date: string } | null;
  consultation: VisitQuote;
  report: VisitQuote;
}

export const quoteOf = (quote: AppointmentQuote, kind: VisitKind) =>
  kind === "REPORT" ? quote.report : quote.consultation;

export const feeText = (quote: VisitQuote) =>
  !quote.allowed
    ? "Not possible"
    : quote.fee === 0
      ? "Free"
      : formatMoney(quote.fee ?? 0);

/** Why this is the fee. */
export function feeReason(quote: VisitQuote, kind: VisitKind): string {
  if (!quote.allowed) return quote.reason ?? "";
  if (quote.window)
    return `Within ${windowText({ withinValue: quote.window.value, withinUnit: quote.window.unit })} of the last consultation`;
  return kind === "REPORT" ? "No charge for report shows" : "Consultation fee";
}
