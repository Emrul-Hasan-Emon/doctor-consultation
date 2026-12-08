"use client";

import { useQuery } from "@tanstack/react-query";
import { Spinner } from "@/shared/ui/spinner";
import { CallLogCard } from "@/shared/calls/call-log-card";
import type { CallLog as CallLogData } from "@/shared/calls/types";
import { api } from "@/apps/doctor/lib/api";

export const callLogKey = (appointmentId: number) =>
  ["calls", appointmentId] as const;

/** Every call attempt of an online visit, with the totals. */
export function CallLog({ appointmentId }: { appointmentId: number }) {
  const { data, isLoading } = useQuery({
    queryKey: callLogKey(appointmentId),
    queryFn: () => api<CallLogData>(`doctor/call/appointment/${appointmentId}`),
  });
  if (isLoading) return <Spinner />;
  return data ? (
    <CallLogCard
      data={data}
      cancelledLabel="You hung up before it was answered"
    />
  ) : null;
}
