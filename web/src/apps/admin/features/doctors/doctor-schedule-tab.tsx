"use client";

import { useQuery } from "@tanstack/react-query";
import { OffDatesCard } from "@/shared/chamber/off-dates";
import { WeeklyTimetable } from "@/shared/chamber/weekly-timetable";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { ErrorState } from "@/shared/ui/empty-state";
import { Spinner } from "@/shared/ui/spinner";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { DoctorScheduleOverview } from "@/apps/admin/lib/types";

export function DoctorScheduleTab({ doctorId }: { doctorId: number }) {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["doctor-schedule", doctorId],
    queryFn: () =>
      api<DoctorScheduleOverview>(`admin/schedule/doctors/${doctorId}`),
  });

  if (isLoading) return <Spinner />;
  if (error)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!data) return null;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader
          title="Weekly schedule"
          description={`Chambers and online hours together. Select a block to edit it. Consultation duration ${data.doctor.consultationDurationMinutes} minutes.`}
        />
        <CardBody>
          {data.chambers.length === 0 ? (
            <p className="text-sm text-zinc-500">No chambers yet.</p>
          ) : (
            <WeeklyTimetable
              chambers={data.chambers}
              editHref={(id) => `/admin/chambers/${id}/edit`}
            />
          )}
        </CardBody>
      </Card>

      <OffDatesCard
        api={api}
        path={`admin/schedule/doctors/${doctorId}/off-dates`}
        offDates={data.offDates}
        description="Upcoming days the doctor is unavailable"
      />
    </div>
  );
}
