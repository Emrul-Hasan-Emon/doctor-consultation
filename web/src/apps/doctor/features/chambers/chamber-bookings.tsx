"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { PanelCard } from "@/shared/ui/panel-card";
import { Pagination } from "@/shared/ui/pagination";
import { Tabs } from "@/shared/ui/tabs";
import { todayDhaka } from "@/shared/lib/format";
import type { Paginated } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { AppointmentTable } from "@/apps/doctor/features/appointments/appointment-table";
import type { DoctorAppointment } from "@/apps/doctor/lib/types";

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

/** Every booking made for one chamber. */
export function ChamberBookings({ chamberId }: { chamberId: number }) {
  const [tab, setTab] = useState("upcoming");
  const [page, setPage] = useState(1);
  const today = todayDhaka();
  const query = {
    chamberId,
    page,
    limit: 10,
    ...(tab === "upcoming"
      ? { from: today, order: "asc" }
      : tab === "past"
        ? { to: yesterday(today), order: "desc" }
        : { order: "desc" }),
  };
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["appointments", query],
    queryFn: () =>
      api<Paginated<DoctorAppointment>>("doctor/appointment", { query }),
    placeholderData: keepPreviousData,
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
        <AppointmentTable
          hideWhere
          rows={data?.items}
          loading={isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          emptyTitle="No bookings here"
        />
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </PanelCard>
    </div>
  );
}
