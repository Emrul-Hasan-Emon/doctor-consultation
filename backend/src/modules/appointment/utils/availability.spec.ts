import {
  bookableCount,
  buildSlotViews,
  DayFacts,
  isSlotPast,
  listCounts,
  lowestFreeSlot,
  prematureStatusReason,
  resolveClosedReason,
} from './availability';
import { buildSlots, turnList } from '../../schedule/utils/slots';

const base: DayFacts = {
  date: '2026-10-10',
  today: '2026-10-08',
  advanceBookingDays: 30,
  chamberActive: true,
  doctorOff: false,
  dayIsOff: false,
  activeTurnCount: 1,
};

describe('resolveClosedReason', () => {
  it('is open for a normal day', () => {
    expect(resolveClosedReason(base)).toBeNull();
  });
  it('today is open', () => {
    expect(resolveClosedReason({ ...base, date: base.today })).toBeNull();
  });
  it('past dates', () => {
    expect(resolveClosedReason({ ...base, date: '2026-10-07' })).toBe('PAST');
  });
  it('beyond the booking window, last day inclusive', () => {
    expect(resolveClosedReason({ ...base, date: '2026-11-07' })).toBeNull();
    expect(resolveClosedReason({ ...base, date: '2026-11-08' })).toBe(
      'OUT_OF_WINDOW',
    );
  });
  it('doctor off beats chamber off', () => {
    expect(
      resolveClosedReason({ ...base, doctorOff: true, dayIsOff: true }),
    ).toBe('DOCTOR_OFF');
  });
  it('chamber day off or inactive chamber', () => {
    expect(resolveClosedReason({ ...base, dayIsOff: true })).toBe(
      'CHAMBER_OFF',
    );
    expect(resolveClosedReason({ ...base, chamberActive: false })).toBe(
      'CHAMBER_OFF',
    );
  });
  it('no turns', () => {
    expect(resolveClosedReason({ ...base, activeTurnCount: 0 })).toBe(
      'NO_TURNS',
    );
  });
  it('past wins over everything else', () => {
    expect(
      resolveClosedReason({
        ...base,
        date: '2026-10-01',
        doctorOff: true,
        activeTurnCount: 0,
      }),
    ).toBe('PAST');
  });
});

describe('isSlotPast', () => {
  it('compares against now only for today', () => {
    expect(isSlotPast('2026-10-09', '2026-10-08', '00:00:00', 1000)).toBe(
      false,
    );
    expect(isSlotPast('2026-10-07', '2026-10-08', '23:00:00', 0)).toBe(true);
    expect(isSlotPast('2026-10-08', '2026-10-08', '10:00:00', 600)).toBe(true);
    expect(isSlotPast('2026-10-08', '2026-10-08', '10:15:00', 600)).toBe(false);
  });
});

describe('bookableCount', () => {
  const slots = buildSlots({
    startTime: '10:00',
    endTime: '11:00',
    maxPatients: 4,
    slotDurationMinutes: 15,
  });
  const count = (date: string, now: number, taken: number[] = []) =>
    bookableCount(slots, new Set(taken), date, '2026-10-08', now);

  it('counts every free place of a coming day', () => {
    expect(count('2026-10-09', 1439)).toBe(4);
    expect(count('2026-10-09', 0, [1, 3])).toBe(2);
  });
  it('leaves out places of today that have begun', () => {
    expect(count('2026-10-08', 615)).toBe(2); // 10:00 and 10:15 have begun
    expect(count('2026-10-08', 615, [3])).toBe(1);
    expect(count('2026-10-08', 700)).toBe(0);
  });
  it('has nothing on a past day', () => {
    expect(count('2026-10-07', 0)).toBe(0);
  });
});

describe('prematureStatusReason', () => {
  const today = '2026-10-08';
  const check = (
    status: 'IN_PROGRESS' | 'NO_SHOW',
    date: string,
    now: number,
  ) => prematureStatusReason(status, date, '10:00:00', today, now);

  it('starts from the appointment date, even before the slot', () => {
    expect(check('IN_PROGRESS', '2026-10-07', 0)).toBeNull();
    expect(check('IN_PROGRESS', today, 0)).toBeNull();
    expect(check('IN_PROGRESS', '2026-10-09', 1439)).not.toBeNull();
  });
  it('marks a no-show only once the slot has started', () => {
    expect(check('NO_SHOW', '2026-10-07', 0)).toBeNull();
    expect(check('NO_SHOW', today, 599)).not.toBeNull();
    expect(check('NO_SHOW', today, 600)).toBeNull();
    expect(check('NO_SHOW', '2026-10-09', 1439)).not.toBeNull();
  });
});

describe('buildSlotViews', () => {
  const slots = buildSlots({
    startTime: '10:00',
    endTime: '11:00',
    maxPatients: 4,
    slotDurationMinutes: 15,
  });
  const ctx = {
    date: '2026-10-08',
    today: '2026-10-08',
    nowMinutes: 10 * 60 + 20,
    closed: false,
  };

  it('marks booked, past and free', () => {
    const v = buildSlotViews(slots, [{ slotNumber: 1, appointment: 'a' }], ctx);
    expect(v.map((s) => s.status)).toEqual(['BOOKED', 'PAST', 'FREE', 'FREE']);
    expect(v[0].appointment).toBe('a');
    expect(v[1].appointment).toBeNull();
  });
  it('closed dates have no free slot', () => {
    const v = buildSlotViews(slots, [], {
      ...ctx,
      date: '2026-10-20',
      closed: true,
    });
    expect(v.every((s) => s.status === 'PAST')).toBe(true);
  });
});

describe('lowestFreeSlot', () => {
  const slots = buildSlots({
    startTime: '10:00',
    endTime: '11:00',
    maxPatients: 3,
    slotDurationMinutes: 15,
  });
  it('picks the lowest gap', () => {
    expect(lowestFreeSlot(slots, [1, 3])?.slotNumber).toBe(2);
    expect(lowestFreeSlot(slots, [])?.slotNumber).toBe(1);
  });
  it('returns null when full', () => {
    expect(lowestFreeSlot(slots, [1, 2, 3])).toBeNull();
  });
});

describe('listCounts', () => {
  const turn = {
    startTime: '09:00',
    endTime: '10:00',
    maxPatients: 4,
    maxReportPatients: 2,
    slotDurationMinutes: 15,
  };
  const counts = (reportSerial: boolean, taken?: number[]) =>
    listCounts(
      turn,
      reportSerial,
      taken && new Set(taken),
      '2026-03-02',
      '2026-03-01',
      0,
    );

  it('counts the main and the report show list apart', () => {
    expect(counts(false, [1])).toEqual({
      capacity: 4,
      booked: 1,
      remaining: 3,
    });
    expect(counts(true, [1, 2])).toEqual({
      capacity: 2,
      booked: 2,
      remaining: 0,
    });
    expect(counts(true)).toEqual({ capacity: 2, booked: 0, remaining: 2 });
  });
});

describe('turnList', () => {
  const turn = {
    startTime: '09:00',
    endTime: '10:00',
    maxPatients: 3,
    slotDurationMinutes: 15,
  };
  it('keeps the main list as the turn', () => {
    expect(turnList(turn, false)).toBe(turn);
  });
  it('gives the report list its own places, from the same start', () => {
    const slots = buildSlots(turnList({ ...turn, maxReportPatients: 2 }, true));
    expect(slots.map((s) => s.startTime)).toEqual(['09:00:00', '09:15:00']);
  });
  it('takes as many places as the turn when no number is set; 0 is none', () => {
    expect(buildSlots(turnList(turn, true))).toHaveLength(3);
    expect(
      buildSlots(turnList({ ...turn, maxReportPatients: 0 }, true)),
    ).toEqual([]);
  });
});
