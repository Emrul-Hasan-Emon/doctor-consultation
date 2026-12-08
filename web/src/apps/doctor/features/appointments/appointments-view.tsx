"use client";

import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ListCard } from "@/shared/ui/list-card";
import { PageBanner } from "@/shared/ui/page-banner";
import { Input, Select } from "@/shared/ui/input";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { STATUS_LABEL } from "@/shared/ui/status-badge";
import { Tabs } from "@/shared/ui/tabs";
import type { Chamber } from "@/shared/chamber/types";
import { chamberLabel } from "@/shared/lib/chamber";
import { todayDhaka } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import type { Paginated } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { useSummary } from "@/apps/doctor/lib/queries";
import type { DoctorAppointment } from "@/apps/doctor/lib/types";
import { AppointmentTable } from "./appointment-table";

const TABS = [
  { key: "today", label: "Today" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "all", label: "All" },
];

const shift = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** The date range and day order behind each tab. */
function range(tab: string, date: string) {
  const today = todayDhaka();
  if (tab === "today") return { date: today, order: "asc" };
  if (tab === "upcoming") return { from: shift(today, 1), order: "asc" };
  if (tab === "past") return { to: shift(today, -1), order: "desc" };
  return { date, order: "desc" };
}

export function AppointmentsView() {
  const { get, page, set } = useListParams({ tab: "today" });
  const tab = get("tab");
  const search = get("search");
  const status = get("status");
  const date = get("date");
  const chamberId = get("chamberId");

  const chambers = useQuery({
    queryKey: ["chambers"],
    queryFn: () => api<Chamber[]>("doctor/chamber"),
  });

  const query = {
    page,
    limit: 20,
    search,
    status,
    chamberId,
    ...range(tab, date),
  };
  const { data: summary } = useSummary();
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["appointments", query],
    queryFn: () =>
      api<Paginated<DoctorAppointment>>("doctor/appointment", { query }),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageBanner
        icon={CalendarDays}
        title="Appointments"
        description="Your bookings, online and at your chambers."
        stats={[
          {
            icon: CalendarClock,
            label: "Still to see today",
            value:
              summary &&
              summary.today.confirmed +
                summary.today.inProgress +
                summary.today.onHold,
            onClick: () => set({ tab: "today", date: null }),
          },
          {
            icon: CheckCircle2,
            label: "Seen today",
            value: summary?.today.completed,
          },
          {
            icon: CalendarDays,
            label: "Next 7 days",
            value: summary?.next7Days,
            onClick: () => set({ tab: "upcoming", date: null }),
          },
          {
            icon: Stethoscope,
            label: "Seen in all",
            value: summary?.completedTotal,
          },
        ]}
        actions={
          <Link href="/doctor/appointments/new">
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
        onChange={(key) => set({ tab: key, date: null })}
      />
      <ListCard
        toolbar={
          <>
            <SearchInput
              value={search}
              onChange={(v) => set({ search: v })}
              placeholder="Patient name or mobile"
            />
            <Select
              aria-label="Status"
              className="w-44"
              value={status}
              onChange={(e) => set({ status: e.target.value })}
            >
              <option value="">All statuses</option>
              {Object.entries(STATUS_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Chamber"
              className="w-56"
              value={chamberId}
              onChange={(e) => set({ chamberId: e.target.value })}
            >
              <option value="">All chambers</option>
              {chambers.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {chamberLabel(c)}
                </option>
              ))}
            </Select>
            {tab === "all" && (
              <Input
                type="date"
                aria-label="Date"
                className="w-44"
                value={date}
                onChange={(e) => set({ date: e.target.value })}
              />
            )}
          </>
        }
      >
        <AppointmentTable
          rows={data?.items}
          loading={isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          emptyTitle="No appointments here"
        />
        {data && (
          <Pagination meta={data.meta} onPage={(p) => set({ page: p })} />
        )}
      </ListCard>
    </>
  );
}
