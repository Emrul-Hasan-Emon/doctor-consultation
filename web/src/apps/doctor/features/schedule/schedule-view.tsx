"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { OffDatesCard } from "@/shared/chamber/off-dates";
import type { DoctorScheduleOverview } from "@/shared/chamber/types";
import { WeeklyTimetable } from "@/shared/chamber/weekly-timetable";
import { CalendarDays, Clock, Building2, CalendarOff } from "lucide-react";
import { PanelCard } from "@/shared/ui/panel-card";
import { PageBanner } from "@/shared/ui/page-banner";
import { ErrorState } from "@/shared/ui/empty-state";
import { Spinner } from "@/shared/ui/spinner";
import { api, errorMessage } from "@/apps/doctor/lib/api";

export function ScheduleView() {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["doctor-schedule"],
    queryFn: () => api<DoctorScheduleOverview>("doctor/schedule"),
  });

  return (
    <>
      <PageBanner
        icon={CalendarDays}
        title="Schedule"
        description="Your week across chambers and online, and your days off."
        stats={
          data && [
            {
              icon: Building2,
              label: "Chambers",
              value: data.chambers.length,
            },
            {
              icon: Clock,
              label: "Minutes per visit",
              value: data.doctor.consultationDurationMinutes,
            },
            {
              icon: CalendarOff,
              label: "Days off ahead",
              value: data.offDates.length,
            },
          ]
        }
      />
      {isLoading && <Spinner />}
      {error && (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      )}
      {data && (
        <div className="flex flex-col gap-6">
          <PanelCard
            icon={CalendarDays}
            title="Weekly schedule"
            description={`Select a block to change it. A visit takes ${data.doctor.consultationDurationMinutes} minutes.`}
            bodyClassName="p-6"
          >
            <div>
              {data.chambers.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  No chambers yet.{" "}
                  <Link
                    href="/doctor/chambers/new"
                    className="font-semibold text-teal-700 hover:underline"
                  >
                    Add one
                  </Link>
                </p>
              ) : (
                <WeeklyTimetable
                  chambers={data.chambers}
                  editHref={(id) => `/doctor/chambers/${id}/edit`}
                />
              )}
            </div>
          </PanelCard>
          <OffDatesCard
            api={api}
            path="doctor/schedule/off-dates"
            offDates={data.offDates}
            description="Days you will not see patients, here or online"
          />
        </div>
      )}
    </>
  );
}
