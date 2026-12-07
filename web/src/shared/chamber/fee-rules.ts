import { formatMoney } from "@/shared/lib/format";

export type VisitKind = "CONSULTATION" | "REPORT";
export type WindowUnit = "DAY" | "MONTH";

/** One fee time frame, counted from the last consultation in the chamber. */
export interface FeeRule {
  kind: VisitKind;
  withinValue: number;
  withinUnit: WindowUnit;
  fee: number;
}

export const MAX_WITHIN: Record<WindowUnit, number> = { DAY: 365, MONTH: 36 };

export const windowText = (rule: Pick<FeeRule, "withinValue" | "withinUnit">) =>
  `${rule.withinValue} ${rule.withinUnit === "DAY" ? "day" : "month"}${rule.withinValue === 1 ? "" : "s"}`;

/** "৳400 within 1 month, ৳600 within 2 months", or an empty string. */
export const rulesText = (rules: readonly FeeRule[], kind: VisitKind) =>
  rules
    .filter((r) => r.kind === kind)
    .map((r) => `${formatMoney(r.fee)} within ${windowText(r)}`)
    .join(", ");

export const followUpText = (rules: readonly FeeRule[]) =>
  rulesText(rules, "CONSULTATION") || "No follow-up fee";

export const reportText = (chamber: {
  chargesReportFee: boolean;
  feeRules: readonly FeeRule[];
}) =>
  chamber.chargesReportFee ? rulesText(chamber.feeRules, "REPORT") : "Free";
