"use client";

import Link from "next/link";
import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FileText, ImageIcon } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { Spinner } from "@/shared/ui/spinner";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Tabs } from "@/shared/ui/tabs";
import { formatDate, formatDateTime, formatTime } from "@/shared/lib/format";
import type { AppointmentStatus } from "@/shared/lib/types";
import type { MedicalDocument } from "@/shared/documents/documents-panel";
import { Place } from "@/apps/patient/components/place";
import { Serial } from "@/apps/patient/components/serial";
import { StatusChips } from "@/apps/patient/components/status-chips";
import { api, errorMessage } from "@/apps/patient/lib/api";
import type {
  PatientAppointment,
  PrescriptionItem,
} from "@/apps/patient/lib/types";
import { T } from "@/shared/i18n/translate";

const TABS = [
  { key: "bookings", label: "Bookings" },
  { key: "prescriptions", label: "Prescriptions" },
  { key: "documents", label: "Documents" },
];

interface CursorPage<T> {
  items: T[];
  nextCursor: number | null;
}

/** A cursor-paged list from one endpoint, with a button for the next page. */
function usePaged<Row>(
  key: unknown[],
  path: string,
  query: Record<string, string | number | undefined>,
) {
  const list = useInfiniteQuery({
    queryKey: key,
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) =>
      api<CursorPage<Row>>(path, {
        query: { ...query, cursor: pageParam, limit: 15 },
      }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  return { list, rows: list.data?.pages.flatMap((p) => p.items) };
}

function MoreButton({
  list,
}: {
  list: {
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => unknown;
  };
}) {
  if (!list.hasNextPage) return null;
  return (
    <div className="border-t border-zinc-100 p-3 text-center">
      <Button
        variant="secondary"
        size="sm"
        loading={list.isFetchingNextPage}
        onClick={() => list.fetchNextPage()}
      >
        Load more
      </Button>
    </div>
  );
}

function Body({
  loading,
  error,
  onRetry,
  empty,
  children,
}: {
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  empty: string | null;
  children: React.ReactNode;
}) {
  if (loading) return <Spinner />;
  if (error)
    return <ErrorState message={errorMessage(error)} onRetry={onRetry} />;
  if (empty) return <EmptyState title={empty} />;
  return <>{children}</>;
}

function Bookings({ doctorId }: { doctorId: number }) {
  const [status, setStatus] = useState<AppointmentStatus | null>(null);
  const { list, rows } = usePaged<PatientAppointment>(
    ["doctor-bookings", doctorId, status],
    "patient/appointment/feed",
    { doctorId, status: status ?? undefined },
  );
  return (
    <>
      <StatusChips value={status} onChange={setStatus} withAll />
      <Card className="overflow-hidden">
        <Body
          loading={list.isLoading}
          error={list.error}
          onRetry={() => list.refetch()}
          empty={rows?.length === 0 ? "No appointments" : null}
        >
          <ul className="divide-y divide-zinc-100">
            {rows?.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/patient/appointments/${a.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm hover:bg-zinc-50"
                >
                  <span>
                    <span className="block font-semibold text-zinc-800">
                      {formatDate(a.appointmentDate)}
                    </span>
                    <span className="block text-xs text-zinc-500">
                      {formatTime(a.slotStartTime)}, <Serial a={a} />
                    </span>
                  </span>
                  <Place chamber={a.chamber} />
                  <StatusBadge status={a.status} />
                </Link>
              </li>
            ))}
          </ul>
          <MoreButton list={list} />
        </Body>
      </Card>
    </>
  );
}

function Prescriptions({ doctorId }: { doctorId: number }) {
  const { list, rows } = usePaged<PrescriptionItem>(
    ["doctor-prescriptions", doctorId],
    "patient/prescription",
    { doctorId },
  );
  return (
    <Card className="overflow-hidden">
      <Body
        loading={list.isLoading}
        error={list.error}
        onRetry={() => list.refetch()}
        empty={rows?.length === 0 ? "No prescriptions yet" : null}
      >
        <ul className="divide-y divide-zinc-100">
          {rows?.map((p) => (
            <li key={p.id}>
              <Link
                href={`/patient/prescriptions/${p.id}`}
                className="flex items-center justify-between px-5 py-3 text-sm hover:bg-zinc-50"
              >
                <span className="font-semibold text-teal-700">
                  <T>Prescription</T>
                  {p.sequence > 1 ? ` ${p.sequence}` : ""}
                </span>
                <span className="text-xs text-zinc-500">
                  {formatDate(p.appointmentDate)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <MoreButton list={list} />
      </Body>
    </Card>
  );
}

const size = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

function Documents({ doctorId }: { doctorId: number }) {
  const { list, rows } = usePaged<MedicalDocument>(
    ["doctor-documents", doctorId],
    "patient/document",
    { doctorId },
  );
  return (
    <Card className="overflow-hidden">
      <Body
        loading={list.isLoading}
        error={list.error}
        onRetry={() => list.refetch()}
        empty={rows?.length === 0 ? "No documents yet" : null}
      >
        <ul className="divide-y divide-zinc-100">
          {rows?.map((d) => {
            const Icon = d.kind === "PDF" ? FileText : ImageIcon;
            return (
              <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-600">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate font-semibold text-teal-700 hover:underline"
                  >
                    {d.title || (d.kind === "PDF" ? "PDF file" : "Image")}
                  </a>
                  <p className="text-xs text-zinc-500">
                    {d.kind} · {size(d.sizeBytes)} ·{" "}
                    {formatDateTime(d.createdAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <MoreButton list={list} />
      </Body>
    </Card>
  );
}

/** What you and one doctor have: bookings, prescriptions and documents. */
export function DoctorHistory({ doctorId }: { doctorId: number }) {
  const [tab, setTab] = useState("bookings");
  return (
    <>
      <Tabs items={TABS} active={tab} onChange={setTab} />
      {tab === "bookings" && <Bookings doctorId={doctorId} />}
      {tab === "prescriptions" && <Prescriptions doctorId={doctorId} />}
      {tab === "documents" && <Documents doctorId={doctorId} />}
    </>
  );
}
