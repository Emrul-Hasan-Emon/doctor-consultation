"use client";

import { useQuery } from "@tanstack/react-query";
import { PhoneCall, Video } from "lucide-react";
import { Badge, type Tone } from "@/shared/ui/badge";
import { PanelCard } from "@/shared/ui/panel-card";
import { Spinner } from "@/shared/ui/spinner";
import { formatDateTime } from "@/shared/lib/format";
import { api } from "@/apps/doctor/lib/api";
import {
  CALL_STATUS_LABEL,
  clock,
  type CallLog as CallLogData,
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

export const callLogKey = (appointmentId: number) =>
  ["calls", appointmentId] as const;

/** Every call attempt of an online visit, with the totals. */
export function CallLog({ appointmentId }: { appointmentId: number }) {
  const { data, isLoading } = useQuery({
    queryKey: callLogKey(appointmentId),
    queryFn: () => api<CallLogData>(`doctor/call/appointment/${appointmentId}`),
  });
  if (isLoading) return <Spinner />;
  if (!data || !data.calls.length) return null;
  const { summary } = data;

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
              <Badge tone={TONE[c.status]}>{CALL_STATUS_LABEL[c.status]}</Badge>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Rang {formatDateTime(c.initiatedAt)}
              {c.answeredAt &&
                `, answered ${formatDateTime(c.answeredAt)}, talked ${clock(c.durationSeconds)}`}
              {c.endedAt &&
                !c.answeredAt &&
                `, over ${formatDateTime(c.endedAt)}`}
            </p>
          </li>
        ))}
      </ul>
    </PanelCard>
  );
}
