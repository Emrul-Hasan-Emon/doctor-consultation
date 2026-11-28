import { toMinutes } from '../../schedule/utils/slots';

/** One active weekly turn of any of a doctor's chambers. */
export interface WeeklyTurn {
  chamberId: number;
  chamberType: string;
  chamberName: string | null;
  weekday: number;
  startTime: string;
  endTime: string;
}

const DAYS = [
  'Saturday',
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
];

const label = (t: WeeklyTurn) =>
  t.chamberType === 'ONLINE'
    ? 'Online'
    : (t.chamberName ?? `chamber ${t.chamberId}`);

const range = (t: WeeklyTurn) =>
  `${t.startTime.slice(0, 5)}-${t.endTime.slice(0, 5)}`;

/**
 * Messages for turns of `chamberId` that overlap another chamber's turn on the
 * same weekday. Turns that only touch (one ends as the next starts) are fine.
 * Overlaps inside one chamber are rejected earlier by validateTurns.
 */
export function findClashes(turns: WeeklyTurn[], chamberId: number): string[] {
  const mine = turns.filter((t) => t.chamberId === chamberId);
  const others = turns.filter((t) => t.chamberId !== chamberId);
  const messages: string[] = [];
  for (const a of mine) {
    for (const b of others) {
      if (
        Number(a.weekday) === Number(b.weekday) &&
        toMinutes(a.startTime) < toMinutes(b.endTime) &&
        toMinutes(b.startTime) < toMinutes(a.endTime)
      ) {
        messages.push(
          `${DAYS[Number(a.weekday)]} ${range(a)} overlaps ${label(b)} ${range(b)}`,
        );
      }
    }
  }
  return messages;
}
