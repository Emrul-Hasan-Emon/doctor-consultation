import { VisitKind, WindowUnit } from '../../../database/enums';
import { addDays, addMonths } from '../../shared/utils/date';

/** A fee that applies within a time frame after the last consultation. */
export interface FeeRule {
  kind: VisitKind;
  withinValue: number;
  withinUnit: WindowUnit;
  fee: number;
}

export interface FeePlan {
  /** Standard consultation fee: no earlier visit, or no time frame covers it. */
  fee: number;
  /** Off: a report show is free, whenever it is after a consultation. */
  chargesReportFee: boolean;
  rules: readonly FeeRule[];
}

export interface FeeWindow {
  value: number;
  unit: WindowUnit;
}

export type FeeQuote =
  | { allowed: true; fee: number; window: FeeWindow | null }
  | { allowed: false; reason: string };

export const MAX_WITHIN: Record<WindowUnit, number> = {
  [WindowUnit.DAY]: 365,
  [WindowUnit.MONTH]: 36,
};

/** The last date (inclusive) a time frame covers. */
export const windowEnd = (from: string, value: number, unit: WindowUnit) =>
  unit === WindowUnit.DAY ? addDays(from, value) : addMonths(from, value);

/** Whether a time frame counted from `from` still covers a visit on `date`. */
export const stillCovers = (from: string, window: FeeWindow, date: string) =>
  from <= date && date <= windowEnd(from, window.value, window.unit);

/**
 * The rule that applies on `date`: of the time frames still covering it, the
 * one that ends first. Two ending on the same day: the cheaper one.
 */
function covering(
  rules: readonly FeeRule[],
  kind: VisitKind,
  date: string,
  last: string,
): FeeRule | null {
  const open = rules
    .filter((r) => r.kind === kind)
    .map((rule) => ({
      rule,
      end: windowEnd(last, rule.withinValue, rule.withinUnit),
    }))
    .filter((r) => date <= r.end)
    .sort((a, b) => a.end.localeCompare(b.end) || a.rule.fee - b.rule.fee);
  return open[0]?.rule ?? null;
}

const applied = (rule: FeeRule): FeeQuote => ({
  allowed: true,
  fee: rule.fee,
  window: { value: rule.withinValue, unit: rule.withinUnit },
});

/**
 * The fee of a visit on `date` in one chamber.
 *
 * `lastConsultation` is the date of the patient's last COMPLETED consultation
 * in this same chamber, follow-ups included, or null. Other chambers never
 * count, and neither do report shows.
 */
export function quoteFee(
  plan: FeePlan,
  kind: VisitKind,
  date: string,
  lastConsultation: string | null,
): FeeQuote {
  const last =
    lastConsultation && lastConsultation <= date ? lastConsultation : null;

  if (kind === VisitKind.CONSULTATION) {
    const rule = last && covering(plan.rules, kind, date, last);
    return rule
      ? applied(rule)
      : { allowed: true, fee: plan.fee, window: null };
  }

  if (!last) {
    return {
      allowed: false,
      reason: 'A report show needs a completed consultation in this chamber',
    };
  }
  if (!plan.chargesReportFee) return { allowed: true, fee: 0, window: null };
  const rule = covering(plan.rules, kind, date, last);
  return rule
    ? applied(rule)
    : {
        allowed: false,
        reason: 'The report show time has passed; book a consultation instead',
      };
}

/** Consultation before report show; within each, the shortest time first. */
export function sortRules<T extends FeeRule>(rules: readonly T[]): T[] {
  const end = (r: T) => windowEnd('2026-01-01', r.withinValue, r.withinUnit);
  return [...rules].sort(
    (a, b) => a.kind.localeCompare(b.kind) || end(a).localeCompare(end(b)),
  );
}

/** Just the fields of a rule, for responses. */
export const toFeeRules = (rules: readonly FeeRule[]): FeeRule[] =>
  sortRules(rules).map(({ kind, withinValue, withinUnit, fee }) => ({
    kind,
    withinValue,
    withinUnit,
    fee,
  }));

const UNIT_WORD: Record<WindowUnit, string> = {
  [WindowUnit.DAY]: 'day',
  [WindowUnit.MONTH]: 'month',
};

const label = (r: FeeRule) =>
  `${r.kind === VisitKind.REPORT ? 'Report show' : 'Consultation'} within ${r.withinValue} ${UNIT_WORD[r.withinUnit]}${r.withinValue === 1 ? '' : 's'}`;

/** Everything wrong with a chamber's fee plan; empty when it can be saved. */
export function feePlanErrors(plan: FeePlan): string[] {
  const errors: string[] = [];
  const whole = (n: number) => Number.isInteger(n) && n >= 0;
  if (!whole(plan.fee)) errors.push('The standard fee cannot be negative');

  const seen = new Set<string>();
  for (const rule of plan.rules) {
    const max = MAX_WITHIN[rule.withinUnit];
    if (!whole(rule.withinValue) || rule.withinValue < 1) {
      errors.push(`${label(rule)}: the time frame must be at least 1`);
    } else if (rule.withinValue > max) {
      errors.push(`${label(rule)}: the time frame can be at most ${max}`);
    }
    if (!whole(rule.fee)) errors.push(`${label(rule)}: fee cannot be negative`);
    const key = `${rule.kind}:${rule.withinValue}:${rule.withinUnit}`;
    if (seen.has(key)) errors.push(`${label(rule)} is listed twice`);
    seen.add(key);
  }

  const reports = plan.rules.filter((r) => r.kind === VisitKind.REPORT).length;
  if (plan.chargesReportFee && !reports) {
    errors.push('Add at least one report show fee with its time frame');
  }
  if (!plan.chargesReportFee && reports) {
    errors.push('Report show fees need charging for report shows switched on');
  }
  return errors;
}
