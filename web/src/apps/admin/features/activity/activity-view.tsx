"use client";

import { api, errorMessage } from "@/apps/admin/lib/api";
import { AsyncSelect } from "@/shared/forms/async-select";
import { ActivityView } from "@/shared/activity/activity-view";
import type { ActivityItem, ActivityQuery } from "@/shared/activity/types";
import type { Paginated } from "@/shared/lib/types";
import { useListParams } from "@/shared/lib/use-list-params";
import { fetchDoctorOptions } from "@/apps/admin/features/appointments/shared";

export const loadActivity = (query: ActivityQuery) =>
  api<Paginated<ActivityItem>>("admin/activity", { query });

/** The page of the record an entry is about, where the portal has one. */
function recordHref(item: ActivityItem): string | null {
  switch (item.entityType) {
    case "Appointment":
      return `/admin/appointments/${item.entityId}`;
    case "Doctor":
      return `/admin/doctors/${item.entityId}`;
    case "Patient":
      return `/admin/patients/${item.entityId}`;
    default:
      return null;
  }
}

function DoctorFilter() {
  const lp = useListParams();
  const doctorId = lp.get("doctorId");
  const doctorName = lp.get("doctorName");
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium text-zinc-700">Doctor</span>
      <AsyncSelect
        cacheKey="activity-filter-doctor"
        fetchOptions={fetchDoctorOptions}
        placeholder="All doctors"
        clearable
        value={
          doctorId
            ? {
                id: Number(doctorId),
                label: doctorName || `Doctor #${doctorId}`,
              }
            : null
        }
        onChange={(o) =>
          lp.set({ doctorId: o?.id ?? null, doctorName: o?.label ?? null })
        }
      />
    </div>
  );
}

export function AdminActivityView() {
  return (
    <ActivityView
      portal="admin"
      load={loadActivity}
      errorText={errorMessage}
      recordHref={recordHref}
      extraFilter={<DoctorFilter />}
      filterKeys={["doctorId", "doctorName"]}
      description="Who did what and when, for every record, newest first"
    />
  );
}
