/** What the call carries. Audio calls never publish video. */
export enum CallKind {
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO',
}

/**
 * RINGING: the doctor called, the patient has not answered.
 * ANSWERED: both are in the call.
 * The rest are final: REJECTED by the patient, CANCELLED by the doctor while
 * ringing, MISSED when nobody answered in time, ENDED after it was answered,
 * FAILED when the call could not be set up.
 */
export enum CallStatus {
  RINGING = 'RINGING',
  ANSWERED = 'ANSWERED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  MISSED = 'MISSED',
  ENDED = 'ENDED',
  FAILED = 'FAILED',
}

export enum CallEndReason {
  DOCTOR_HANGUP = 'DOCTOR_HANGUP',
  PATIENT_HANGUP = 'PATIENT_HANGUP',
  PATIENT_REJECTED = 'PATIENT_REJECTED',
  DOCTOR_CANCELLED = 'DOCTOR_CANCELLED',
  RING_TIMEOUT = 'RING_TIMEOUT',
  /** The connection was lost and nobody came back. */
  DISCONNECTED = 'DISCONNECTED',
  /** An admin ended a call that was stuck. */
  ADMIN_ENDED = 'ADMIN_ENDED',
  ERROR = 'ERROR',
}

/** The timeline of a call, one row per thing that happened. */
export enum CallEventType {
  INITIATED = 'INITIATED',
  ANSWERED = 'ANSWERED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  MISSED = 'MISSED',
  ENDED = 'ENDED',
  TOKEN_ISSUED = 'TOKEN_ISSUED',
  PARTICIPANT_JOINED = 'PARTICIPANT_JOINED',
  PARTICIPANT_LEFT = 'PARTICIPANT_LEFT',
  ROOM_FINISHED = 'ROOM_FINISHED',
}
