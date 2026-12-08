import { toInputTime, WEEKDAYS } from "@/shared/lib/format";
import type { Chamber, ChamberDay } from "@/shared/chamber/types";

/** Editable (string based) copy of a turn. `id` is kept for existing turns. */
export interface TurnDraft {
  key: string;
  id?: number;
  startTime: string;
  endTime: string;
  maxPatients: string;
  /** Separate report list only. Blank means "as many as max patients". */
  maxReportPatients: string;
  /** Blank means "use the doctor's consultation duration". */
  slotDurationMinutes: string;
}

export interface DayDraft {
  weekday: number;
  isOff: boolean;
  turns: TurnDraft[];
}

let counter = 0;
export const newKey = () => `t${Date.now().toString(36)}${counter++}`;

/** Ten patients, or fewer when fewer slots fit the default hours. */
export function emptyTurn(defaultSlot: number | null): TurnDraft {
  const fit = slotsThatFit("09:00", "12:00", defaultSlot);
  return {
    key: newKey(),
    startTime: "09:00",
    endTime: "12:00",
    maxPatients: String(Math.min(10, fit || 10)),
    maxReportPatients: "",
    // Starts at the doctor's own visit length; it can be changed per turn.
    slotDurationMinutes: defaultSlot ? String(defaultSlot) : "",
  };
}

export function emptyDays(): DayDraft[] {
  return WEEKDAYS.map((d) => ({ weekday: d.value, isOff: false, turns: [] }));
}

export function toDrafts(days: ChamberDay[]): DayDraft[] {
  return WEEKDAYS.map((d) => {
    const day = days.find((x) => x.weekday === d.value);
    return {
      weekday: d.value,
      isOff: day?.isOff ?? false,
      turns: (day?.turns ?? [])
        .filter((t) => t.isActive !== false)
        .map((t) => ({
          key: newKey(),
          id: t.id,
          startTime: toInputTime(t.startTime),
          endTime: toInputTime(t.endTime),
          maxPatients: String(t.maxPatients),
          maxReportPatients:
            t.maxReportPatients != null ? String(t.maxReportPatients) : "",
          slotDurationMinutes:
            t.slotDurationMinutes !== undefined
              ? String(t.slotDurationMinutes)
              : "",
        })),
    };
  });
}

/** 'HH:mm' or 'HH:mm:ss' -> minutes since midnight, null when invalid. */
export function toMinutes(time: string): number | null {
  const m = /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(time);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

const toInt = (v: string): number | null => {
  if (v.trim() === "" || !/^\d+$/.test(v.trim())) return null;
  return Number(v);
};

/** Slots that fit in the window: floor((end - start) / slotDuration). */
export function slotsThatFit(
  startTime: string,
  endTime: string,
  slotMinutes: number | null,
): number | null {
  const s = toMinutes(startTime);
  const e = toMinutes(endTime);
  if (s === null || e === null || !slotMinutes || slotMinutes < 1) return null;
  if (e <= s) return 0;
  return Math.floor((e - s) / slotMinutes);
}

/** Bookable slots: slots that fit, capped by max patients. */
export function bookableSlots(
  fit: number | null,
  maxPatients: number | null,
): number | null {
  if (fit === null) return null;
  if (maxPatients === null) return fit;
  return Math.min(fit, maxPatients);
}

export function effectiveSlotMinutes(
  turn: TurnDraft,
  defaultSlot: number | null,
): number | null {
  return toInt(turn.slotDurationMinutes) ?? defaultSlot;
}

export function turnCapacity(turn: TurnDraft, defaultSlot: number | null) {
  const fit = slotsThatFit(
    turn.startTime,
    turn.endTime,
    effectiveSlotMinutes(turn, defaultSlot),
  );
  return { fit, bookable: bookableSlots(fit, toInt(turn.maxPatients)) };
}

export interface DayErrors {
  day: string[];
  turns: Record<string, string[]>;
}
export type ScheduleErrors = Record<number, DayErrors>;

export function validateSchedule(
  days: DayDraft[],
  defaultSlot: number | null,
  separateReports: boolean,
): { errors: ScheduleErrors; valid: boolean } {
  const errors: ScheduleErrors = {};
  let valid = true;
  for (const day of days) {
    const de: DayErrors = { day: [], turns: {} };
    if (day.isOff && day.turns.length > 0) {
      de.day.push("A day that is off cannot have turns.");
    }
    const ranges: { key: string; s: number; e: number }[] = [];
    for (const t of day.turns) {
      const te: string[] = [];
      const s = toMinutes(t.startTime);
      const e = toMinutes(t.endTime);
      if (s === null) te.push("Start time is required.");
      if (e === null) te.push("End time is required.");
      if (s !== null && e !== null) {
        if (e <= s) te.push("End time must be after start time.");
        else ranges.push({ key: t.key, s, e });
      }
      const max = toInt(t.maxPatients);
      if (max === null || max < 1) te.push("Max patients must be at least 1.");
      if (t.slotDurationMinutes.trim() !== "") {
        const sl = toInt(t.slotDurationMinutes);
        if (sl === null || sl < 1)
          te.push("Slot duration must be at least 1 minute.");
      }
      const slot = effectiveSlotMinutes(t, defaultSlot);
      const fit = slotsThatFit(t.startTime, t.endTime, slot);
      if (fit !== null && e !== null && s !== null && e > s) {
        if (fit < 1) te.push("The time window is shorter than one slot.");
        else if (max !== null && max > fit)
          te.push(`Max patients cannot exceed the ${fit} slots that fit.`);
      }
      if (separateReports && t.maxReportPatients.trim() !== "") {
        const places = toInt(t.maxReportPatients);
        if (places === null) te.push("Report show places must be 0 or more.");
        else if (fit !== null && fit > 0 && places > fit)
          te.push(
            `Report show places cannot exceed the ${fit} slots that fit.`,
          );
      }
      if (te.length) de.turns[t.key] = te;
    }
    ranges.sort((a, b) => a.s - b.s);
    for (let i = 1; i < ranges.length; i++) {
      if (ranges[i].s < ranges[i - 1].e) {
        const k = ranges[i].key;
        de.turns[k] = [...(de.turns[k] ?? []), "Overlaps another turn."];
      }
    }
    if (de.day.length || Object.keys(de.turns).length) {
      errors[day.weekday] = de;
      valid = false;
    }
  }
  return { errors, valid };
}

/** Adds an error to each turn that overlaps another chamber's hours. */
export function withClashes(
  errors: ScheduleErrors,
  days: DayDraft[],
  others: Chamber[],
): { errors: ScheduleErrors; clashes: number } {
  const out: ScheduleErrors = { ...errors };
  let clashes = 0;
  for (const day of days) {
    if (day.isOff) continue;
    for (const turn of day.turns) {
      const s = toMinutes(turn.startTime);
      const e = toMinutes(turn.endTime);
      if (s === null || e === null) continue;
      for (const chamber of others) {
        const other = chamber.days.find((d) => d.weekday === day.weekday);
        if (!other || other.isOff) continue;
        for (const o of other.turns) {
          const os = toMinutes(o.startTime);
          const oe = toMinutes(o.endTime);
          if (o.isActive === false || os === null || oe === null) continue;
          if (s >= oe || os >= e) continue;
          const where =
            chamber.chamberType === "ONLINE"
              ? "online hours"
              : (chamber.hospital?.name ?? chamber.name ?? "another chamber");
          const current = out[day.weekday] ?? { day: [], turns: {} };
          out[day.weekday] = {
            day: current.day,
            turns: {
              ...current.turns,
              [turn.key]: [
                ...(current.turns[turn.key] ?? []),
                `Overlaps ${where}, ${toInputTime(o.startTime)} to ${toInputTime(o.endTime)}.`,
              ],
            },
          };
          clashes++;
        }
      }
    }
  }
  return { errors: out, clashes };
}

/**
 * A shared list sends no report show places, so a turn keeps the number it
 * has for when the lists are separate again.
 */
export function toPayloadDays(days: DayDraft[], separateReports: boolean) {
  return days.map((d) => ({
    weekday: d.weekday,
    isOff: d.isOff,
    turns: d.isOff
      ? []
      : d.turns.map((t) => ({
          ...(t.id !== undefined ? { id: t.id } : {}),
          startTime: t.startTime,
          endTime: t.endTime,
          maxPatients: Number(t.maxPatients),
          ...(separateReports
            ? {
                maxReportPatients:
                  t.maxReportPatients.trim() === ""
                    ? null
                    : Number(t.maxReportPatients),
              }
            : {}),
          ...(t.slotDurationMinutes.trim() !== ""
            ? { slotDurationMinutes: Number(t.slotDurationMinutes) }
            : {}),
        })),
  }));
}
