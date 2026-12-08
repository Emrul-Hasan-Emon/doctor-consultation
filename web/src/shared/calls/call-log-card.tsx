import { PhoneCall, Video } from "lucide-react";
import { Badge, type Tone } from "@/shared/ui/badge";
import { PanelCard } from "@/shared/ui/panel-card";
import { formatDateTime } from "@/shared/lib/format";
import {
  CALL_STATUS_LABEL,
  clock,
  type CallLog,
  type CallStatus,
} from "./types";

const TONE: Record<CallStatus, Tone> = {
  RINGING: "blue",
  ANSWERED: "green",
  ENDED: "green",
  REJECTED: "red",
  MISSED: "amber",
  CANCELLED: "gray",
  FAILED: "red",
};

const EVENT_LABEL: Record<string, string> = {
  INITIATED: "Doctor rang",
  ANSWERED: "Patient answered",
  REJECTED: "Patient turned it down",
  CANCELLED: "Doctor hung up before it was answered",
  MISSED: "Nobody answered",
  ENDED: "Call ended",
  TOKEN_ISSUED: "Joining details issued",
  PARTICIPANT_JOINED: "Joined the room",
  PARTICIPANT_LEFT: "Left the room",
  ROOM_FINISHED: "Room closed",
};

/** Every call attempt of an online visit, with the totals. */
export function CallLogCard({
  data,
  cancelledLabel,
  showEvents = false,
}: {
  data: CallLog;
  /** Who hung up, from the reader's point of view. */
  cancelledLabel?: string;
  /** Also list every event of each call (who joined, who left, when). */
  showEvents?: boolean;
}) {
  if (!data.calls.length) return null;
  const { summary } = data;
  const label = (s: CallStatus) =>
    s === "CANCELLED" && cancelledLabel ? cancelledLabel : CALL_STATUS_LABEL[s];

  return (
    <PanelCard
      icon={PhoneCall}
      title="Call log"
      description={`${summary.attempts} ${summary.attempts === 1 ? "attempt" : "attempts"}, ${clock(summary.totalSeconds)} talked in all`}
      bodyClassName="p-0"
    >
      <ul className="divide-y divide-zinc-100">
        {[...data.calls].reverse().map((c) => (
          <li key={c.id} className="px-6 py-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 font-semibold text-zinc-800">
                {c.kind === "VIDEO" ? (
                  <Video className="size-4 text-zinc-500" aria-hidden />
                ) : (
                  <PhoneCall className="size-4 text-zinc-500" aria-hidden />
                )}
                {c.kind === "VIDEO" ? "Video call" : "Audio call"}
              </p>
              <Badge tone={TONE[c.status]}>{label(c.status)}</Badge>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Rang {formatDateTime(c.initiatedAt)}
              {c.answeredAt &&
                `, answered ${formatDateTime(c.answeredAt)}, talked ${clock(c.durationSeconds)}`}
              {c.endedAt &&
                !c.answeredAt &&
                `, over ${formatDateTime(c.endedAt)}`}
              {c.endReason &&
                `, ${c.endReason.toLowerCase().replace(/_/g, " ")}`}
            </p>
            {showEvents && (
              <ol className="mt-2 space-y-0.5 border-l border-zinc-200 pl-3 text-xs text-zinc-600">
                {c.events.map((e, i) => (
                  <li key={i}>
                    <span className="text-zinc-400">
                      {formatDateTime(e.occurredAt)}
                    </span>{" "}
                    {EVENT_LABEL[e.type] ?? e.type}
                    {e.identity && ` (${e.identity})`}
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ul>
    </PanelCard>
  );
}
