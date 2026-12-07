/**
 * PENDING: a patient asked for the slot and nobody has confirmed it yet.
 * CONFIRMED: booked by staff, or a pending request that was confirmed.
 * IN_PROGRESS / ON_HOLD: the consultation has started, or is paused.
 * Order matters: it is the order of the database enum.
 */
export enum AppointmentStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
  NO_SHOW = 'NO_SHOW',
}
