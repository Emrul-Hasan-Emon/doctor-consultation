import {
  addDays,
  addMonths,
  isValidDate,
  nowMinutesDhaka,
  todayDhaka,
  weekdayOf,
} from './date';
import { normalizeMobile, tryNormalizeMobile } from './mobile';

describe('date utils', () => {
  it('maps weekdays with Saturday = 0', () => {
    expect(weekdayOf('2026-10-10')).toBe(0); // Saturday
    expect(weekdayOf('2026-10-11')).toBe(1); // Sunday
    expect(weekdayOf('2026-10-16')).toBe(6); // Friday
  });
  it('adds days across month ends', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
  });
  it('adds months, stopping at the end of a shorter month', () => {
    expect(addMonths('2026-03-01', 1)).toBe('2026-04-01');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-11-30', 3)).toBe('2027-02-28');
  });
  it('validates calendar dates', () => {
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(isValidDate('2026-02-28')).toBe(true);
  });
});

// Dhaka is six hours ahead of UTC all year.
describe('the Dhaka day boundary', () => {
  const lastMinute = new Date('2026-10-01T17:59:59Z');
  const midnight = new Date('2026-10-01T18:00:00Z');

  it('changes the date at midnight in Dhaka, not in UTC', () => {
    expect(todayDhaka(lastMinute)).toBe('2026-10-01');
    expect(todayDhaka(midnight)).toBe('2026-10-02');
    expect(todayDhaka(new Date('2026-10-02T00:00:00Z'))).toBe('2026-10-02');
  });
  it('counts minutes from midnight in Dhaka', () => {
    expect(nowMinutesDhaka(lastMinute)).toBe(23 * 60 + 59);
    expect(nowMinutesDhaka(midnight)).toBe(0);
    expect(nowMinutesDhaka(new Date('2026-10-02T03:30:00Z'))).toBe(9 * 60 + 30);
  });
  it('rolls over the year', () => {
    expect(todayDhaka(new Date('2026-12-31T18:00:00Z'))).toBe('2027-01-01');
  });
});

describe('mobile', () => {
  it('normalizes the common formats', () => {
    expect(normalizeMobile('+8801712345678')).toBe('01712345678');
    expect(normalizeMobile('8801712345678')).toBe('01712345678');
    expect(normalizeMobile('017 1234-5678')).toBe('01712345678');
  });
  it('rejects non-mobile numbers', () => {
    expect(tryNormalizeMobile('0121234567')).toBeNull();
    expect(tryNormalizeMobile('abc')).toBeNull();
  });
});
