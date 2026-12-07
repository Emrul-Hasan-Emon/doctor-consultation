import { VisitKind, WindowUnit } from '../../../database/enums';
import {
  FeePlan,
  feePlanErrors,
  FeeRule,
  quoteFee,
  stillCovers,
} from './fee-plan';

const { CONSULTATION, REPORT } = VisitKind;
const { DAY, MONTH } = WindowUnit;

const rule = (
  kind: VisitKind,
  withinValue: number,
  withinUnit: WindowUnit,
  fee: number,
): FeeRule => ({ kind, withinValue, withinUnit, fee });

// The agreed example. Listed out of order on purpose.
const plan: FeePlan = {
  fee: 800,
  chargesReportFee: true,
  rules: [
    rule(CONSULTATION, 2, MONTH, 600),
    rule(REPORT, 7, DAY, 200),
    rule(CONSULTATION, 1, MONTH, 400),
    rule(REPORT, 3, DAY, 0),
  ],
};
const LAST = '2026-03-01';
const fee = (kind: VisitKind, date: string, last: string | null = LAST) => {
  const quote = quoteFee(plan, kind, date, last);
  return quote.allowed ? quote.fee : quote.reason;
};

describe('quoteFee: consultation', () => {
  it('charges the standard fee on a first visit', () => {
    expect(quoteFee(plan, CONSULTATION, LAST, null)).toEqual({
      allowed: true,
      fee: 800,
      window: null,
    });
  });
  it('uses the time frame that covers the date', () => {
    expect(fee(CONSULTATION, '2026-03-20')).toBe(400);
    expect(fee(CONSULTATION, '2026-04-20')).toBe(600);
    expect(fee(CONSULTATION, '2026-06-10')).toBe(800);
  });
  it('includes the last day of a time frame', () => {
    expect(fee(CONSULTATION, '2026-04-01')).toBe(400);
    expect(fee(CONSULTATION, '2026-04-02')).toBe(600);
    expect(fee(CONSULTATION, '2026-05-01')).toBe(600);
    expect(fee(CONSULTATION, '2026-05-02')).toBe(800);
  });
  it('says which time frame set the fee', () => {
    expect(quoteFee(plan, CONSULTATION, '2026-03-20', LAST)).toMatchObject({
      window: { value: 1, unit: MONTH },
    });
  });
  it('ignores a consultation dated after the visit', () => {
    expect(fee(CONSULTATION, '2026-03-20', '2026-03-25')).toBe(800);
  });
  it('picks the shortest of mixed units, then the cheaper', () => {
    const mixed: FeePlan = {
      fee: 900,
      chargesReportFee: false,
      rules: [
        rule(CONSULTATION, 1, MONTH, 500),
        rule(CONSULTATION, 10, DAY, 700),
        rule(CONSULTATION, 31, DAY, 300),
      ],
    };
    const at = (date: string) => quoteFee(mixed, CONSULTATION, date, LAST);
    expect(at('2026-03-05')).toMatchObject({ fee: 700 });
    // 1 month and 31 days both end on 1 April.
    expect(at('2026-03-20')).toMatchObject({ fee: 300 });
  });
});

describe('quoteFee: report show', () => {
  it('follows the report time frames', () => {
    expect(fee(REPORT, '2026-03-03')).toBe(0);
    expect(fee(REPORT, '2026-03-04')).toBe(0);
    expect(fee(REPORT, '2026-03-07')).toBe(200);
    expect(fee(REPORT, '2026-03-08')).toBe(200);
  });
  it('is not allowed after the last time frame', () => {
    expect(fee(REPORT, '2026-03-09')).toMatch(/time has passed/);
    expect(fee(REPORT, '2026-03-15')).toMatch(/book a consultation/);
  });
  it('needs a completed consultation in the chamber', () => {
    expect(fee(REPORT, '2026-03-03', null)).toMatch(/completed consultation/);
  });
  it('is free at any time when the chamber does not charge', () => {
    const free: FeePlan = { fee: 800, chargesReportFee: false, rules: [] };
    expect(quoteFee(free, REPORT, '2027-01-01', LAST)).toEqual({
      allowed: true,
      fee: 0,
      window: null,
    });
    expect(quoteFee(free, REPORT, LAST, null).allowed).toBe(false);
  });
});

describe('feePlanErrors', () => {
  const errors = (over: Partial<FeePlan>) =>
    feePlanErrors({ ...plan, ...over }).join('; ');

  it('accepts the example and a plan with no rules', () => {
    expect(errors({})).toBe('');
    expect(errors({ chargesReportFee: false, rules: [] })).toBe('');
  });
  it('wants a report time frame when charging for reports', () => {
    expect(errors({ rules: [] })).toMatch(/at least one report show fee/);
  });
  it('refuses report fees when not charging', () => {
    expect(errors({ chargesReportFee: false })).toMatch(/switched on/);
  });
  it('refuses the same time frame twice per kind', () => {
    const twice = [rule(REPORT, 3, DAY, 0), rule(REPORT, 3, DAY, 50)];
    expect(errors({ rules: twice })).toMatch(/within 3 days is listed twice/);
  });
  it('refuses bad numbers', () => {
    expect(errors({ fee: -1 })).toMatch(/standard fee/);
    const bad = [
      rule(REPORT, 0, DAY, 10),
      rule(CONSULTATION, 40, MONTH, 10),
      rule(CONSULTATION, 1, MONTH, -5),
      rule(CONSULTATION, 1.5, DAY, 5),
    ];
    const text = errors({ rules: bad });
    expect(text).toMatch(/at least 1/);
    expect(text).toMatch(/at most 36/);
    expect(text).toMatch(/fee cannot be negative/);
  });
});

describe('stillCovers', () => {
  const month = { value: 1, unit: MONTH };
  it('holds from the consultation to the end of the time frame', () => {
    expect(stillCovers(LAST, month, LAST)).toBe(true);
    expect(stillCovers(LAST, month, '2026-04-01')).toBe(true);
    expect(stillCovers(LAST, month, '2026-04-02')).toBe(false);
    expect(stillCovers(LAST, month, '2026-02-28')).toBe(false);
  });
});
