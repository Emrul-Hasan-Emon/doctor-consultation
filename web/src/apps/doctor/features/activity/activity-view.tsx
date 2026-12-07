"use client";

import { api, errorMessage } from "@/apps/doctor/lib/api";
import { ActivityView } from "@/shared/activity/activity-view";
import type { ActivityItem, ActivityQuery } from "@/shared/activity/types";
import type { Paginated } from "@/shared/lib/types";

export const loadActivity = (query: ActivityQuery) =>
  api<Paginated<ActivityItem>>("doctor/activity", { query });

function recordHref(item: ActivityItem): string | null {
  return item.entityType === "Appointment"
    ? `/doctor/appointments/${item.entityId}`
    : null;
}

export function DoctorActivityView() {
  return (
    <ActivityView
      portal="doctor"
      load={loadActivity}
      errorText={errorMessage}
      recordHref={recordHref}
      description="What you, your staff and the clinic did, newest first"
    />
  );
}
