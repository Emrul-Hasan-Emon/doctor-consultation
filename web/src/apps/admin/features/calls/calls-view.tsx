"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, type Tone } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Input, Select } from "@/shared/ui/input";
import { ConfirmDialog } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { useToast } from "@/shared/ui/toast";
import { clock, type CallSession, type CallStatus } from "@/shared/calls/types";
import { formatDateTime } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { Paginated } from "@/apps/admin/lib/types";

interface CallRow extends CallSession {
  doctorId: number;
  doctorName: string;
  patientId: number;
  patientName: string;
}

interface Overview {
  live: number;
  today: number;
  answeredToday: number;
  missedToday: number;
  otherToday: number;
  talkSecondsToday: number;
  answerRate: number | null;
}

const STATUS: Record<CallStatus, { label: string; tone: Tone }> = {
  RINGING: { label: "Ringing", tone: "amber" },
  ANSWERED: { label: "On the call", tone: "blue" },
  ENDED: { label: "Finished", tone: "green" },
  MISSED: { label: "Missed", tone: "red" },
  REJECTED: { label: "Rejected", tone: "gray" },
  CANCELLED: { label: "Cancelled", tone: "gray" },
  FAILED: { label: "Failed", tone: "red" },
};

const REASON: Record<string, string> = {
  DOCTOR_HANGUP: "Doctor hung up",
  PATIENT_HANGUP: "Patient hung up",
  PATIENT_REJECTED: "Patient rejected",
  DOCTOR_CANCELLED: "Doctor cancelled",
  RING_TIMEOUT: "Nobody answered",
  DISCONNECTED: "Connection lost",
  ADMIN_ENDED: "Ended by an admin",
  ERROR: "Error",
};

const isLive = (s: CallStatus) => s === "RINGING" || s === "ANSWERED";

function Tile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
        {label}
      </p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-900">
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-zinc-500">{hint}</p>}
    </Card>
  );
}

/** Every online call of the clinic: what is live, what was missed, how long they ran. */
export function CallsView() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const p = useListParams();
  const search = p.get("search");
  const status = p.get("status");
  const kind = p.get("kind");
  const from = p.get("from");
  const to = p.get("to");
  const [ending, setEnding] = useState<CallRow | null>(null);

  const params = { page: p.page, limit: 20, search, status, kind, from, to };
  const overview = useQuery({
    queryKey: ["call-overview"],
    queryFn: () => api<Overview>("admin/call/overview"),
    refetchInterval: 10_000,
  });
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["calls", params],
    queryFn: () => api<Paginated<CallRow>>("admin/call", { query: params }),
    placeholderData: (prev) => prev,
    refetchInterval: 10_000,
  });

  const end = useMutation({
    mutationFn: (c: CallRow) =>
      api<CallRow>(`admin/call/${c.id}/end`, { method: "POST" }),
    onSuccess: async () => {
      toast.success("Call ended");
      await queryClient.invalidateQueries({ queryKey: ["calls"] });
      await queryClient.invalidateQueries({ queryKey: ["call-overview"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setEnding(null),
  });

  const o = overview.data;
  const columns: Column<CallRow>[] = [
    { header: "Started", cell: (c) => formatDateTime(c.initiatedAt) },
    { header: "Doctor", cell: (c) => c.doctorName },
    { header: "Patient", cell: (c) => c.patientName },
    {
      header: "Visit",
      cell: (c) => (
        <Link
          href={`/admin/appointments/${c.appointmentId}`}
          className="font-semibold text-teal-700 hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          #{c.appointmentId}
        </Link>
      ),
    },
    { header: "Type", cell: (c) => (c.kind === "VIDEO" ? "Video" : "Audio") },
    {
      header: "Result",
      cell: (c) => (
        <div className="flex flex-col items-start gap-1">
          <Badge tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Badge>
          {c.endReason && (
            <span className="text-xs text-zinc-500">
              {REASON[c.endReason] ?? c.endReason}
            </span>
          )}
        </div>
      ),
    },
    {
      header: "Talk time",
      cell: (c) => (c.answeredAt ? clock(c.durationSeconds) : ""),
    },
    {
      header: "",
      className: "text-right",
      cell: (c) =>
        isLive(c.status) && (
          <Button size="sm" variant="ghost" onClick={() => setEnding(c)}>
            End call
          </Button>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Online calls"
        description="Calls of online consultations, updated every few seconds"
      />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Tile label="Live now" value={o?.live ?? "-"} />
        <Tile label="Calls today" value={o?.today ?? "-"} />
        <Tile
          label="Answered"
          value={o?.answeredToday ?? "-"}
          hint={o?.answerRate != null ? `${o.answerRate}% of calls` : undefined}
        />
        <Tile label="Missed" value={o?.missedToday ?? "-"} />
        <Tile
          label="Talk time today"
          value={o ? clock(o.talkSecondsToday) : "-"}
        />
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4">
          <SearchInput
            value={search}
            onChange={(v) => p.set({ search: v })}
            placeholder="Doctor or patient"
          />
          <Select
            aria-label="Result"
            className="w-40"
            value={status}
            onChange={(e) => p.set({ status: e.target.value })}
          >
            <option value="">All results</option>
            {(Object.keys(STATUS) as CallStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS[s].label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Type"
            className="w-32"
            value={kind}
            onChange={(e) => p.set({ kind: e.target.value })}
          >
            <option value="">Audio and video</option>
            <option value="VIDEO">Video</option>
            <option value="AUDIO">Audio</option>
          </Select>
          <Input
            type="date"
            aria-label="From"
            className="w-40"
            value={from ?? ""}
            onChange={(e) => p.set({ from: e.target.value })}
          />
          <Input
            type="date"
            aria-label="To"
            className="w-40"
            value={to ?? ""}
            onChange={(e) => p.set({ to: e.target.value })}
          />
        </div>
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(c) => c.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          empty={{ title: "No calls found" }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>
      <ConfirmDialog
        open={ending !== null}
        title="End this call?"
        message="Use this only for a call that is stuck. Both sides are disconnected and the visit stays as it is."
        confirmLabel="End call"
        loading={end.isPending}
        onConfirm={() => ending && end.mutate(ending)}
        onClose={() => setEnding(null)}
      />
    </>
  );
}
