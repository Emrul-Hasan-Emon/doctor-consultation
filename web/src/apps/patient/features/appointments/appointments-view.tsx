"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Tabs } from "@/shared/ui/tabs";
import { VISIT_LABEL } from "@/shared/appointments/visit";
import {
  bilingual,
  formatDate,
  formatMoney,
  formatTime,
  todayDhaka,
} from "@/shared/lib/format";
import type { Paginated } from "@/shared/lib/types";
import { Place } from "@/apps/patient/components/place";
import { Serial } from "@/apps/patient/components/serial";
import { api, errorMessage } from "@/apps/patient/lib/api";
import type { PatientAppointment } from "@/apps/patient/lib/types";
import { useRouter } from "next/navigation";
import { T } from "@/shared/i18n/translate";
import { StatusChips } from "@/apps/patient/components/status-chips";
import type { AppointmentStatus } from "@/shared/lib/types";

const TABS = [
  { key: "all", label: "All" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
];

const yesterday = () => {
  const d = new Date(`${todayDhaka()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

const columns: Column<PatientAppointment>[] = [
  {
    header: "Date and time",
    cell: (a) => (
      <Link
        href={`/patient/appointments/${a.id}`}
        className="block whitespace-nowrap"
      >
        <span className="block font-semibold text-zinc-800">
          {formatDate(a.appointmentDate)}
        </span>
        <span className="block text-xs text-zinc-500">
          {formatTime(a.slotStartTime)}, <Serial a={a} />
        </span>
      </Link>
    ),
  },
  { header: "Doctor", cell: (a) => bilingual(a.doctor.name, a.doctor.nameBN) },
  { header: "Where", cell: (a) => <Place chamber={a.chamber} /> },
  { header: "Visit", cell: (a) => <T>{VISIT_LABEL[a.visitKind]}</T> },
  { header: "Fee", cell: (a) => formatMoney(a.fee) },
  { header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
];

export function AppointmentsView() {
  const router = useRouter();
  const [tab, setTab] = useState("all");
  const [status, setStatus] = useState<AppointmentStatus | null>(null);
  const [page, setPage] = useState(1);
  const query = {
    page,
    limit: 15,
    ...(status ? { status } : {}),
    ...(tab === "upcoming"
      ? { from: todayDhaka() }
      : tab === "past"
        ? { to: yesterday() }
        : {}),
  };
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["appointments", query],
    queryFn: () =>
      api<Paginated<PatientAppointment>>("patient/appointment", { query }),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader
        title="My appointments"
        description="Your requests and visits. A new request stays pending until the clinic confirms it."
        actions={
          <Link href="/patient/appointments/new">
            <Button>
              <CalendarPlus className="size-4" aria-hidden />
              Book appointment
            </Button>
          </Link>
        }
      />
      <Tabs
        items={TABS}
        active={tab}
        onChange={(key) => {
          setTab(key);
          setPage(1);
        }}
      />
      <StatusChips
        value={status}
        onChange={(s) => {
          setStatus(s);
          setPage(1);
        }}
      />
      <Card className="overflow-hidden">
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(a) => a.id}
          loading={isFetching && !data}
          error={error ? errorMessage(error) : null}
          onRetry={refetch}
          empty={{
            title:
              tab === "upcoming"
                ? "No upcoming appointments"
                : tab === "past"
                  ? "No past appointments"
                  : "No appointments",
          }}
          onRowClick={(a) => router.push(`/patient/appointments/${a.id}`)}
        />
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </Card>
    </>
  );
}
