import { ActorType, AppointmentStatus } from '../../../database/enums';
import {
  initialStatus,
  isOpen,
  LIVE_STATUSES,
  moveError,
  OPEN_STATUSES,
} from './status-rules';

const S = AppointmentStatus;
const STAFF = [ActorType.ADMIN, ActorType.DOCTOR, ActorType.DOCTOR_STAFF];

describe('initialStatus', () => {
  it('waits for confirmation when a patient books', () => {
    expect(initialStatus(ActorType.PATIENT)).toBe(S.PENDING);
  });
  it('confirms at once when admin, doctor or staff book', () => {
    for (const actor of STAFF) expect(initialStatus(actor)).toBe(S.CONFIRMED);
  });
});

describe('moveError', () => {
  it('lets admin, doctor and staff confirm a pending request', () => {
    for (const actor of STAFF) {
      expect(moveError(S.PENDING, S.CONFIRMED, actor)).toBeNull();
    }
  });
  it('does not let a patient confirm their own request', () => {
    expect(moveError(S.PENDING, S.CONFIRMED, ActorType.PATIENT)).not.toBeNull();
  });

  it('follows the consultation: start, hold, resume, complete', () => {
    const d = ActorType.DOCTOR;
    expect(moveError(S.CONFIRMED, S.IN_PROGRESS, d)).toBeNull();
    expect(moveError(S.IN_PROGRESS, S.ON_HOLD, d)).toBeNull();
    expect(moveError(S.ON_HOLD, S.IN_PROGRESS, d)).toBeNull();
    expect(moveError(S.IN_PROGRESS, S.COMPLETED, d)).toBeNull();
    expect(moveError(S.ON_HOLD, S.COMPLETED, d)).toBeNull();
  });
  it('cannot skip steps', () => {
    const d = ActorType.DOCTOR;
    expect(moveError(S.PENDING, S.IN_PROGRESS, d)).not.toBeNull();
    expect(moveError(S.CONFIRMED, S.COMPLETED, d)).toMatch(/Start the/);
    expect(moveError(S.CONFIRMED, S.ON_HOLD, d)).not.toBeNull();
    expect(moveError(S.IN_PROGRESS, S.CONFIRMED, d)).not.toBeNull();
  });

  it('can cancel only before the consultation starts', () => {
    for (const from of [S.PENDING, S.CONFIRMED]) {
      for (const actor of [...STAFF, ActorType.PATIENT]) {
        expect(moveError(from, S.CANCELLED, actor)).toBeNull();
      }
    }
    for (const from of [S.IN_PROGRESS, S.ON_HOLD]) {
      expect(moveError(from, S.CANCELLED, ActorType.ADMIN)).toMatch(
        /has started/,
      );
    }
  });

  it('marks a no-show only from confirmed', () => {
    expect(
      moveError(S.CONFIRMED, S.NO_SHOW, ActorType.DOCTOR_STAFF),
    ).toBeNull();
    expect(moveError(S.PENDING, S.NO_SHOW, ActorType.DOCTOR)).not.toBeNull();
    expect(moveError(S.ON_HOLD, S.NO_SHOW, ActorType.DOCTOR)).not.toBeNull();
  });

  it('lets a patient do nothing except cancel', () => {
    const p = ActorType.PATIENT;
    expect(moveError(S.CONFIRMED, S.IN_PROGRESS, p)).not.toBeNull();
    expect(moveError(S.IN_PROGRESS, S.COMPLETED, p)).not.toBeNull();
    expect(moveError(S.IN_PROGRESS, S.ON_HOLD, p)).not.toBeNull();
  });

  it('never leaves a final status', () => {
    for (const from of [S.CANCELLED, S.COMPLETED, S.NO_SHOW]) {
      for (const to of Object.values(S)) {
        expect(moveError(from, to, ActorType.ADMIN)).toMatch(/already/);
      }
    }
  });
});

describe('status groups', () => {
  it('keeps open inside live and final out of both', () => {
    for (const s of OPEN_STATUSES) expect(LIVE_STATUSES).toContain(s);
    for (const s of [S.CANCELLED, S.COMPLETED, S.NO_SHOW]) {
      expect(LIVE_STATUSES).not.toContain(s);
      expect(isOpen(s)).toBe(false);
    }
    expect(isOpen(S.PENDING) && isOpen(S.CONFIRMED)).toBe(true);
    expect(isOpen(S.IN_PROGRESS) || isOpen(S.ON_HOLD)).toBe(false);
  });
});
