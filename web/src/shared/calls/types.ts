/** Responses of the backend's /api/doctor/call routes. */
export type CallKind = "AUDIO" | "VIDEO";

export type CallStatus =
  | "RINGING"
  | "ANSWERED"
  | "REJECTED"
  | "CANCELLED"
  | "MISSED"
  | "ENDED"
  | "FAILED";

export interface CallSession {
  id: number;
  appointmentId: number;
  kind: CallKind;
  status: CallStatus;
  initiatedAt: string;
  ringingUntil: string;
  answeredAt: string | null;
  endedAt: string | null;
  endReason: string | null;
  durationSeconds: number;
}

export interface CallJoin {
  session: CallSession;
  url: string;
  token: string;
}

export interface CallLogItem extends CallSession {
  events: {
    type: string;
    occurredAt: string;
    identity: string | null;
    actorType: string | null;
  }[];
}

export interface CallLog {
  summary: {
    attempts: number;
    answered: number;
    rejected: number;
    missed: number;
    cancelled: number;
    totalSeconds: number;
  };
  calls: CallLogItem[];
}

export const CALL_STATUS_LABEL: Record<CallStatus, string> = {
  RINGING: "Ringing",
  ANSWERED: "On the call",
  REJECTED: "Turned down",
  CANCELLED: "You hung up before it was answered",
  MISSED: "Not answered",
  ENDED: "Finished",
  FAILED: "Could not connect",
};

/** 75 seconds as "1:15"; an hour or more as "1:02:05". */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`;
}
