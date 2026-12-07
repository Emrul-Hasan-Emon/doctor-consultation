import { ActorType, AppointmentStatus } from '../../../database/enums';

const S = AppointmentStatus;

/** Not started yet: can still be confirmed, cancelled or moved. */
export const OPEN_STATUSES: readonly AppointmentStatus[] = [
  S.PENDING,
  S.CONFIRMED,
];

/** The consultation has started and is not finished. */
export const ONGOING_STATUSES: readonly AppointmentStatus[] = [
  S.IN_PROGRESS,
  S.ON_HOLD,
];

/** Everything that still needs the doctor's time. */
export const LIVE_STATUSES: readonly AppointmentStatus[] = [
  ...OPEN_STATUSES,
  ...ONGOING_STATUSES,
];

export const isOpen = (status: AppointmentStatus) =>
  OPEN_STATUSES.includes(status);

const STAFF = [ActorType.ADMIN, ActorType.DOCTOR, ActorType.DOCTOR_STAFF];
const ANYONE = [...STAFF, ActorType.PATIENT];

/**
 * Every allowed move and who may make it. A status with no entry is final.
 * A patient can only withdraw their own request or booking before it starts.
 */
const MOVES: Partial<
  Record<AppointmentStatus, Partial<Record<AppointmentStatus, ActorType[]>>>
> = {
  [S.PENDING]: { [S.CONFIRMED]: STAFF, [S.CANCELLED]: ANYONE },
  [S.CONFIRMED]: {
    [S.IN_PROGRESS]: STAFF,
    [S.NO_SHOW]: STAFF,
    [S.CANCELLED]: ANYONE,
  },
  [S.IN_PROGRESS]: { [S.ON_HOLD]: STAFF, [S.COMPLETED]: STAFF },
  [S.ON_HOLD]: { [S.IN_PROGRESS]: STAFF, [S.COMPLETED]: STAFF },
};

const WORDS: Record<AppointmentStatus, string> = {
  [S.PENDING]: 'pending',
  [S.CONFIRMED]: 'confirmed',
  [S.IN_PROGRESS]: 'in progress',
  [S.ON_HOLD]: 'on hold',
  [S.CANCELLED]: 'cancelled',
  [S.COMPLETED]: 'completed',
  [S.NO_SHOW]: 'a no-show',
};

/** Where a new booking starts: a patient's request waits, staff's is confirmed. */
export const initialStatus = (bookedBy: ActorType): AppointmentStatus =>
  bookedBy === ActorType.PATIENT ? S.PENDING : S.CONFIRMED;

/** Why this move is not allowed, or null when it is. */
export function moveError(
  from: AppointmentStatus,
  to: AppointmentStatus,
  actor: ActorType,
): string | null {
  const moves = MOVES[from];
  if (!moves) return `This appointment is already ${WORDS[from]}`;
  const allowed = moves[to];
  if (!allowed) {
    if (to === S.CANCELLED) {
      return 'A consultation that has started cannot be cancelled';
    }
    if (to === S.CONFIRMED && from === S.CONFIRMED) {
      return 'This appointment is already confirmed';
    }
    if (to === S.COMPLETED && from === S.CONFIRMED) {
      return 'Start the consultation before completing it';
    }
    return `An appointment that is ${WORDS[from]} cannot become ${WORDS[to]}`;
  }
  if (!allowed.includes(actor)) {
    return `A ${actor.toLowerCase().replace('_', ' ')} cannot make this change`;
  }
  return null;
}
