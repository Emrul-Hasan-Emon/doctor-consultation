"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Check, UserPlus, X } from "lucide-react";
import { Person } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ListCard } from "@/shared/ui/list-card";
import { PanelCard } from "@/shared/ui/panel-card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Pagination } from "@/shared/ui/pagination";
import { useToast } from "@/shared/ui/toast";
import type { Api } from "@/shared/lib/api";
import { errorMessage } from "@/shared/lib/api";
import { bilingual, formatDate } from "@/shared/lib/format";
import type { Paginated, Ref } from "@/shared/lib/types";

export interface JoinRequest {
  id: number;
  patientId: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  profilePicUrl: string | null;
  doctor: Ref;
  approval: "PENDING" | "APPROVED" | "REJECTED";
  requestedAt: string;
}

type Filter = "PENDING" | "REJECTED";

/** How many are waiting, for a badge in the menu or a tab. */
export function usePendingCount(api: Api, path: string, doctorId?: number) {
  return useQuery({
    queryKey: ["join-requests", path, "count", doctorId],
    queryFn: async () =>
      (
        await api<Paginated<JoinRequest>>(path, {
          query: { limit: 1, approval: "PENDING", doctorId },
        })
      ).meta.total,
    refetchInterval: 60_000,
  }).data;
}

interface Props {
  api: Api;
  /** `admin/patient-request` or `doctor/patient-request`. */
  path: string;
  /** Show who the patient asked for; useful where many doctors mix. */
  showDoctor?: boolean;
  /** Only one doctor's, for the admin's doctor page. */
  doctorId?: number;
  /** Leave out the card's own title (the page has a banner). */
  bare?: boolean;
}

/** Patients who typed a doctor's key: accept or refuse each one. */
export function JoinRequests({ api, path, showDoctor, doctorId, bare }: Props) {
  const toast = useToast();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [page, setPage] = useState(1);
  const query = { page, limit: 10, approval: filter, doctorId };
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["join-requests", path, query],
    queryFn: () => api<Paginated<JoinRequest>>(path, { query }),
    placeholderData: keepPreviousData,
  });
  const answer = useMutation({
    mutationFn: ({ id, accept }: { id: number; accept: boolean }) =>
      api<void>(`${path}/${id}/${accept ? "approve" : "reject"}`, {
        method: "POST",
      }),
    onSuccess: async (_, { accept }) => {
      toast.success(accept ? "Patient accepted" : "Request refused");
      // The patient lists and the counts change with the answer.
      for (const key of [
        "join-requests",
        "patients",
        "doctor-patients",
        "doctors",
        "summary",
      ]) {
        await qc.invalidateQueries({ queryKey: [key] });
      }
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const columns: Column<JoinRequest>[] = [
    {
      header: "Patient",
      cell: (r) => (
        <Person
          name={bilingual(r.name, r.nameBN)}
          sub={r.mobile}
          src={r.profilePicUrl}
        />
      ),
    },
    ...(showDoctor
      ? [
          {
            header: "Asked for",
            cell: (r: JoinRequest) => bilingual(r.doctor.name, r.doctor.nameBN),
          },
        ]
      : []),
    { header: "Asked on", cell: (r) => formatDate(r.requestedAt) },
    {
      header: "",
      className: "text-right whitespace-nowrap",
      cell: (r) => (
        <>
          <Button
            size="sm"
            disabled={answer.isPending}
            onClick={() => answer.mutate({ id: r.id, accept: true })}
          >
            <Check className="size-4" aria-hidden />
            Accept
          </Button>
          {filter === "PENDING" && (
            <Button
              size="sm"
              variant="ghost"
              disabled={answer.isPending}
              onClick={() => answer.mutate({ id: r.id, accept: false })}
            >
              <X className="size-4 text-red-600" aria-hidden />
              Refuse
            </Button>
          )}
        </>
      ),
    },
  ];

  const pills = (
    <>
      {(["PENDING", "REJECTED"] as const).map((f) => (
        <button
          key={f}
          type="button"
          onClick={() => {
            setFilter(f);
            setPage(1);
          }}
          className={`cursor-pointer rounded-full px-3 py-1 text-[13px] font-semibold ${filter === f ? "bg-ink-800 text-white" : "text-zinc-500 hover:bg-zinc-100"}`}
        >
          {f === "PENDING" ? "Waiting" : "Refused"}
        </button>
      ))}
      {data && filter === "PENDING" && data.meta.total > 0 && (
        <Badge tone="amber">{data.meta.total} waiting</Badge>
      )}
    </>
  );
  const table = (
    <>
      <DataTable
        columns={columns}
        rows={data?.items}
        rowKey={(r) => r.id}
        loading={isFetching}
        error={error ? errorMessage(error) : null}
        onRetry={() => refetch()}
        empty={{
          title:
            filter === "PENDING" ? "No requests waiting" : "Nothing refused",
          description:
            filter === "PENDING"
              ? "A patient who enters a doctor's key in the app appears here."
              : undefined,
        }}
      />
      {data && <Pagination meta={data.meta} onPage={setPage} />}
    </>
  );

  // `bare`: the page already has its own banner, so no second title.
  if (bare) return <ListCard toolbar={pills}>{table}</ListCard>;
  return (
    <PanelCard
      icon={UserPlus}
      title="Join requests"
      description="Patients who entered a doctor's key. Accept or refuse each one."
      bodyClassName="p-0"
    >
      <div className="flex items-center gap-2 border-b border-zinc-100 px-5 py-3">
        {pills}
      </div>
      {table}
    </PanelCard>
  );
}
