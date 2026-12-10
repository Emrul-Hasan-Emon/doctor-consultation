"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import {
  PAYMENT_MODE_LABEL,
  type ChamberPaymentMode,
} from "@/shared/payments/types";
import { Badge, type Tone } from "@/shared/ui/badge";
import { ErrorState } from "@/shared/ui/empty-state";
import { PageBanner } from "@/shared/ui/page-banner";
import { PanelCard } from "@/shared/ui/panel-card";
import { Pagination } from "@/shared/ui/pagination";
import { Spinner } from "@/shared/ui/spinner";
import { errorMessage, type Api } from "@/shared/lib/api";
import { formatDateTime } from "@/shared/lib/format";
import type { PageMeta } from "@/shared/lib/types";

type Kind = "CREATED" | "UPDATED" | "SCHEDULE_CHANGED" | "DELETED";

export interface ChamberChange {
  id: number;
  chamberId: number;
  kind: Kind;
  changes: { field: string; from: unknown; to: unknown }[];
  changedAt: string;
  changedById: number | null;
  changedByName: string | null;
  changedByType: "ADMIN" | "DOCTOR" | "DOCTOR_STAFF" | "PATIENT" | null;
}

interface ChangePage {
  items: ChamberChange[];
  meta: PageMeta;
}

const KIND: Record<Kind, { label: string; tone: Tone }> = {
  CREATED: { label: "Chamber created", tone: "green" },
  UPDATED: { label: "Details changed", tone: "blue" },
  SCHEDULE_CHANGED: { label: "Schedule changed", tone: "amber" },
  DELETED: { label: "Chamber deleted", tone: "red" },
};

const FIELD: Record<string, string> = {
  name: "Name",
  nameBN: "Name (Bangla)",
  hospitalId: "Hospital",
  divisionId: "Division",
  districtId: "District",
  address: "Address",
  addressBN: "Address (Bangla)",
  fee: "Consultation fee",
  chargesReportFee: "Charges for report show",
  reportSerialMode: "Report show serials",
  paymentMode: "Payment",
  description: "Description",
  descriptionBN: "Description (Bangla)",
  advanceBookingDays: "Advance booking days",
  isActive: "Active",
  feeRules: "Follow-up and report fees",
  schedule: "Weekly schedule",
};

const WHO = {
  ADMIN: "Admin",
  DOCTOR: "Doctor",
  DOCTOR_STAFF: "Doctor staff",
  PATIENT: "Patient",
} as const;

/** A stored value as people read it. */
function value(field: string, v: unknown): ReactNode {
  if (v === null || v === undefined || v === "")
    return <span className="text-zinc-400">none</span>;
  if (Array.isArray(v))
    return v.length ? (
      <ul className="space-y-0.5">
        {v.map((line, i) => (
          <li key={i}>{String(line)}</li>
        ))}
      </ul>
    ) : (
      <span className="text-zinc-400">none</span>
    );
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (field === "fee") return `৳${Number(v).toLocaleString("en-IN")}`;
  if (field === "paymentMode")
    return PAYMENT_MODE_LABEL[v as ChamberPaymentMode] ?? String(v);
  if (field === "reportSerialMode")
    return v === "SEPARATE" ? "A separate list" : "One list";
  return String(v);
}

function Entry({ entry }: { entry: ChamberChange }) {
  const kind = KIND[entry.kind];
  return (
    <li className="px-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={kind.tone}>{kind.label}</Badge>
        <p className="text-xs text-zinc-500">
          {formatDateTime(entry.changedAt)} by{" "}
          <span className="font-semibold text-zinc-700">
            {entry.changedByName ?? "Unknown"}
          </span>
          {entry.changedByType && ` (${WHO[entry.changedByType]})`}
        </p>
      </div>
      {entry.changes.length > 0 && (
        <dl className="mt-3 space-y-2.5 text-sm">
          {entry.changes.map((c) => (
            <div key={c.field}>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                {FIELD[c.field] ?? c.field}
              </dt>
              <dd className="mt-0.5 grid gap-1 sm:grid-cols-2">
                <div className="rounded-lg bg-red-50/60 px-3 py-1.5 text-zinc-700">
                  <span className="mr-1.5 text-[11px] font-semibold text-red-700">
                    Before
                  </span>
                  {value(c.field, c.from)}
                </div>
                <div className="rounded-lg bg-emerald-50/70 px-3 py-1.5 text-zinc-800">
                  <span className="mr-1.5 text-[11px] font-semibold text-emerald-700">
                    After
                  </span>
                  {value(c.field, c.to)}
                </div>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}

const changesKey = (scope: string, id: number, page: number, limit: number) =>
  ["chamber-changes", scope, id, page, limit] as const;

/** The latest five changes of a chamber, and a way to the rest. */
export function ChamberHistoryCard({
  api,
  scope,
  chamberId,
  viewAllHref,
}: {
  api: Api;
  scope: string;
  chamberId: number;
  viewAllHref: string;
}) {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: changesKey(scope, chamberId, 1, 5),
    queryFn: () =>
      api<ChangePage>(`${scope}/chamber/${chamberId}/changes`, {
        query: { limit: 5 },
      }),
  });
  return (
    <PanelCard
      icon={History}
      title="Change history"
      description="The latest changes to this chamber, by anyone."
      actions={
        data && data.meta.total > 0 ? (
          <Link
            href={viewAllHref}
            className="text-[13px] font-semibold text-teal-700 hover:underline"
          >
            View all ({data.meta.total})
          </Link>
        ) : undefined
      }
      bodyClassName="p-0"
    >
      {error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Spinner />
      ) : data && data.items.length ? (
        <ul className="divide-y divide-zinc-100">
          {data.items.map((e) => (
            <Entry key={e.id} entry={e} />
          ))}
        </ul>
      ) : (
        <p className="px-6 py-8 text-center text-sm text-zinc-500">
          Nothing has been changed yet.
        </p>
      )}
    </PanelCard>
  );
}

/** Every change of a chamber, newest first. */
export function ChamberHistoryPage({
  api,
  scope,
  chamberId,
  chamberHref,
}: {
  api: Api;
  scope: string;
  chamberId: number;
  chamberHref: string;
}) {
  const [page, setPage] = useState(1);
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: changesKey(scope, chamberId, page, 20),
    queryFn: () =>
      api<ChangePage>(`${scope}/chamber/${chamberId}/changes`, {
        query: { page, limit: 20 },
      }),
    placeholderData: (prev) => prev,
  });
  return (
    <>
      <PageBanner
        icon={History}
        title="Chamber change history"
        description="Every change to this chamber: what it was, what it became, who and when."
        back={{ href: chamberHref, label: "Chamber" }}
      />
      <PanelCard bodyClassName="p-0" title="Changes">
        {error ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : isLoading ? (
          <Spinner />
        ) : data && data.items.length ? (
          <>
            <ul className="divide-y divide-zinc-100">
              {data.items.map((e) => (
                <Entry key={e.id} entry={e} />
              ))}
            </ul>
            <Pagination meta={data.meta} onPage={setPage} />
          </>
        ) : (
          <p className="px-6 py-8 text-center text-sm text-zinc-500">
            Nothing has been changed yet.
          </p>
        )}
      </PanelCard>
    </>
  );
}
