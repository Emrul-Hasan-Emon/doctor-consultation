"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { Person } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { PanelCard } from "@/shared/ui/panel-card";
import { Pagination } from "@/shared/ui/pagination";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Tabs } from "@/shared/ui/tabs";
import {
  bilingual,
  formatDate,
  formatMoney,
  formatTime,
  todayDhaka,
} from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { AppointmentListItem, Paginated } from "@/apps/admin/lib/types";

const TABS = [
  { key: "upcoming", label: "Today and later" },
  { key: "past", label: "Past" },
  { key: "all", label: "All" },
];

const yesterday = (today: string) => {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

const columns: Column<AppointmentListItem>[] = [
  {
    header: "Date and time",
    cell: (a) => (
      <div>
        <p className="font-medium">{formatDate(a.appointmentDate)}</p>
        <p className="text-xs text-zinc-500">
          {formatTime(a.slotStartTime)} - {formatTime(a.slotEndTime)}
        </p>
      </div>
    ),
  },
  {
    header: "Patient",
    cell: (a) => (
      <Person
        name={bilingual(a.patient.name, a.patient.nameBN)}
        sub={a.patient.mobile}
      />
    ),
  },
  {
    header: "Category",
    cell: (a) => (
      <Badge tone={a.category === "NEW" ? "teal" : "blue"}>
        {a.visitKind === "REPORT"
          ? "Report show"
          : a.category === "NEW"
            ? "New"
            : "Follow-up"}
      </Badge>
    ),
  },
  { header: "Fee", cell: (a) => formatMoney(a.fee) },
  { header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
];

/** Every booking made for one chamber. */
export function ChamberBookings({ chamberId }: { chamberId: number }) {
  const router = useRouter();
  const [tab, setTab] = useState("upcoming");
  const [page, setPage] = useState(1);
  const today = todayDhaka();
  const query = {
    chamberId,
    page,
    limit: 10,
    ...(tab === "upcoming"
      ? { from: today }
      : tab === "past"
        ? { to: yesterday(today) }
        : {}),
  };
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["appointments", query],
    queryFn: () =>
      api<Paginated<AppointmentListItem>>("admin/appointment", { query }),
    placeholderData: (prev) => prev,
  });

  return (
    <div className="mt-6">
      <PanelCard
        icon={CalendarDays}
        title="Bookings"
        description="Everyone booked at this chamber."
        bodyClassName="p-0"
      >
        <div className="px-5 pt-3">
          <Tabs
            items={TABS}
            active={tab}
            onChange={(key) => {
              setTab(key);
              setPage(1);
            }}
          />
        </div>
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(a) => a.id}
          loading={isLoading}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          onRowClick={(a) => router.push(`/admin/appointments/${a.id}`)}
          empty={{ title: "No bookings here" }}
        />
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </PanelCard>
    </div>
  );
}
