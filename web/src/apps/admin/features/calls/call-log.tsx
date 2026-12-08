"use client";

import { useQuery } from "@tanstack/react-query";
import { Spinner } from "@/shared/ui/spinner";
import { CallLogCard } from "@/shared/calls/call-log-card";
import type { CallLog as CallLogData } from "@/shared/calls/types";
import { api } from "@/apps/admin/lib/api";

/** Every call of an online visit, with each event of every call. */
export function CallLog({ appointmentId }: { appointmentId: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ["calls", appointmentId],
    queryFn: () => api<CallLogData>(`admin/call/appointment/${appointmentId}`),
  });
  if (isLoading) return <Spinner />;
  return data ? (
    <CallLogCard
      data={data}
      showEvents
      cancelledLabel="Doctor hung up before it was answered"
    />
  ) : null;
}
