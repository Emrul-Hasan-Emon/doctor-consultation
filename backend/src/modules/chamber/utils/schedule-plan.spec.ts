import {
  ExistingTurn,
  normalizeDays,
  planScheduleChange,
  PlanDay,
  TurnUsage,
} from './schedule-plan';

const existing = (over: Partial<ExistingTurn> = {}): ExistingTurn => ({
  id: 1,
  weekday: 2,
  startTime: '09:00:00',
  endTime: '12:00:00',
  slotDurationMinutes: 15,
  maxPatients: 10,
  isActive: true,
  ...over,
});

const day = (over: Partial<PlanDay> = {}): PlanDay => ({
  weekday: 2,
  isOff: false,
  turns: [
    {
      id: 1,
      startTime: '09:00:00',
      endTime: '12:00:00',
      maxPatients: 10,
      slotDurationMinutes: 15,
      isActive: true,
    },
  ],
  ...over,
});

const used = (over: Partial<TurnUsage> = {}): Map<number, TurnUsage> =>
  new Map([
    [
      1,
      {
        scheduledCount: 0,
        maxScheduledSlot: 0,
        hasAnyAppointment: false,
        ...over,
      },
    ],
  ]);

describe('normalizeDays', () => {
  it('defaults slot duration, normalizes times and keeps isActive true', () => {
    const { days, errors } = normalizeDays(
      [
        {
          weekday: 0,
          isOff: false,
          turns: [{ startTime: '09:00', endTime: '10:00', maxPatients: 4 }],
        },
      ],
      15,
    );
    expect(errors).toEqual([]);
    expect(days[0].turns[0]).toMatchObject({
      startTime: '09:00:00',
      endTime: '10:00:00',
      slotDurationMinutes: 15,
      isActive: true,
    });
  });

  it('rejects duplicate weekdays and turns on an off day', () => {
    const { errors } = normalizeDays(
      [
        { weekday: 1, isOff: false, turns: [] },
        {
          weekday: 1,
          isOff: true,
          turns: [{ startTime: '09:00', endTime: '10:00', maxPatients: 1 }],
        },
      ],
      15,
    );
    expect(errors.some((e) => e.includes('more than once'))).toBe(true);
    expect(errors.some((e) => e.includes('cannot have turns'))).toBe(true);
  });

  it('reports overlap and capacity that does not fit', () => {
    const { errors } = normalizeDays(
      [
        {
          weekday: 3,
          isOff: false,
          turns: [
            { startTime: '09:00', endTime: '10:00', maxPatients: 10 },
            { startTime: '09:30', endTime: '11:00', maxPatients: 2 },
          ],
        },
      ],
      15,
    );
    expect(errors.join('|')).toContain('do not fit');
    expect(errors.join('|')).toContain('Turns overlap');
  });

  it('ignores inactive turns when checking overlap', () => {
    const { errors } = normalizeDays(
      [
        {
          weekday: 3,
          isOff: false,
          turns: [
            { startTime: '09:00', endTime: '10:00', maxPatients: 2 },
            {
              startTime: '09:30',
              endTime: '11:00',
              maxPatients: 2,
              isActive: false,
            },
          ],
        },
      ],
      15,
    );
    expect(errors).toEqual([]);
  });
});

describe('planScheduleChange', () => {
  it('creates turns without id and updates turns with id', () => {
    const d = day();
    d.turns.push({
      startTime: '16:00:00',
      endTime: '18:00:00',
      maxPatients: 5,
      slotDurationMinutes: 15,
      isActive: true,
    });
    const plan = planScheduleChange([existing()], [2], [d], used());
    expect(plan.createTurns).toHaveLength(1);
    expect(plan.createTurns[0].sortOrder).toBe(1);
    expect(plan.updateTurns.map((t) => t.id)).toEqual([1]);
    expect(plan.conflicts).toEqual([]);
    expect(plan.invalid).toEqual([]);
  });

  it('flags unknown and duplicate turn ids as invalid', () => {
    const d = day();
    d.turns.push({ ...d.turns[0] }, { ...d.turns[0], id: 99 });
    const plan = planScheduleChange([existing()], [2], [d], used());
    expect(plan.invalid.some((m) => m.includes('99'))).toBe(true);
    expect(plan.invalid.some((m) => m.includes('more than once'))).toBe(true);
  });

  it('deletes a removed turn that never had an appointment', () => {
    const plan = planScheduleChange(
      [existing()],
      [2],
      [day({ turns: [] })],
      used(),
    );
    expect(plan.deleteTurnIds).toEqual([1]);
    expect(plan.deactivateTurnIds).toEqual([]);
  });

  it('deactivates a removed turn that has history', () => {
    const plan = planScheduleChange(
      [existing()],
      [2],
      [day({ turns: [] })],
      used({ hasAnyAppointment: true }),
    );
    expect(plan.deactivateTurnIds).toEqual([1]);
    expect(plan.deleteTurnIds).toEqual([]);
  });

  it('refuses to remove a turn with scheduled appointments', () => {
    const plan = planScheduleChange(
      [existing()],
      [2],
      [day({ turns: [] })],
      used({ scheduledCount: 2, hasAnyAppointment: true, maxScheduledSlot: 3 }),
    );
    expect(plan.conflicts).toHaveLength(1);
    expect(plan.conflicts[0]).toContain('cannot be removed');
  });

  it('refuses to mark a day off while appointments are scheduled', () => {
    const plan = planScheduleChange(
      [existing()],
      [2],
      [day({ isOff: true, turns: [] })],
      used({ scheduledCount: 1, hasAnyAppointment: true, maxScheduledSlot: 1 }),
    );
    expect(plan.conflicts[0]).toContain('marked off');
  });

  it('protects time, duration, active flag and capacity of a booked turn', () => {
    const d = day();
    d.turns[0] = {
      ...d.turns[0],
      startTime: '09:30:00',
      isActive: false,
      maxPatients: 2,
    };
    const plan = planScheduleChange(
      [existing()],
      [2],
      [d],
      used({ scheduledCount: 3, hasAnyAppointment: true, maxScheduledSlot: 5 }),
    );
    expect(plan.conflicts).toHaveLength(3);
  });

  it('allows higher capacity on a booked turn', () => {
    const d = day();
    d.turns[0] = { ...d.turns[0], maxPatients: 12 };
    const plan = planScheduleChange(
      [existing()],
      [2],
      [d],
      used({ scheduledCount: 3, hasAnyAppointment: true, maxScheduledSlot: 5 }),
    );
    expect(plan.conflicts).toEqual([]);
  });

  it('treats time formats HH:mm and HH:mm:ss as equal', () => {
    const plan = planScheduleChange(
      [existing({ startTime: '09:00' })],
      [2],
      [day()],
      used({ scheduledCount: 1, hasAnyAppointment: true, maxScheduledSlot: 1 }),
    );
    expect(plan.conflicts).toEqual([]);
  });

  it('resets existing days missing from the payload to open', () => {
    const plan = planScheduleChange([], [4], [], new Map());
    expect(plan.dayStates).toEqual([{ weekday: 4, isOff: false }]);
  });

  it('only creates day rows for days that carry information', () => {
    const plan = planScheduleChange(
      [],
      [],
      [
        { weekday: 0, isOff: false, turns: [] },
        { weekday: 1, isOff: true, turns: [] },
      ],
      new Map(),
    );
    expect(plan.dayStates).toEqual([{ weekday: 1, isOff: true }]);
  });
});

describe('planScheduleChange: report show places', () => {
  const plan = (
    stored: number | null,
    sent: number | null | undefined,
    usage = used(),
    maxPatients = 10,
  ) => {
    const next = day();
    next.turns[0] = {
      ...next.turns[0],
      maxPatients,
      maxReportPatients: sent,
    };
    return planScheduleChange(
      [existing({ maxReportPatients: stored })],
      [2],
      [next],
      usage,
    );
  };
  const saved = (...args: Parameters<typeof plan>) =>
    plan(...args).updateTurns[0].turn.maxReportPatients;

  it('keeps the stored number when none is sent, and takes a sent one', () => {
    expect(saved(4, undefined)).toBe(4);
    expect(saved(null, undefined)).toBeNull();
    expect(saved(4, 2)).toBe(2);
    expect(saved(4, null)).toBeNull();
  });
  it('trims a kept number to what fits', () => {
    expect(saved(40, undefined)).toBe(12);
  });
  it('refuses to go below a booked report serial', () => {
    const booked = used({ scheduledCount: 1, maxScheduledReportSlot: 3 });
    expect(plan(5, 2, booked).conflicts.join()).toMatch(/report serial/);
    expect(plan(5, 3, booked).conflicts).toEqual([]);
    // null follows max patients.
    expect(plan(5, null, booked, 2).conflicts.join()).toMatch(/report serial/);
  });
});
