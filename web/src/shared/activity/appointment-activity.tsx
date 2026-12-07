"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import type { Paginated } from "@/shared/lib/types";
import { ActivityStep } from "./activity-list";
import type { ActivityItem, ActivityQuery } from "./types";

/** Everything recorded about one appointment, oldest first. */
export function AppointmentActivity({
  portal,
  appointmentId,
  load,
}: {
  portal: string;
  appointmentId: number;
  load: (query: ActivityQuery) => Promise<Paginated<ActivityItem>>;
}) {
  const { data, error, isLoading } = useQuery({
    // Starts like the appointment's own query, so a change refreshes it.
    queryKey: ["appointment", appointmentId, "activity", portal],
    queryFn: () =>
      load({
        area: "appointments",
        entityId: appointmentId,
        limit: 100,
      }),
  });
  const items = data ? [...data.items].reverse() : [];
  return (
    <Card className="mt-6">
      <CardHeader
        title="Activity"
        description="Who did what to this appointment"
      />
      <CardBody>
        {isLoading ? (
          <p className="text-sm text-zinc-500">Loading...</p>
        ) : error ? (
          <p className="text-sm text-red-600">
            The activity could not be loaded.
          </p>
        ) : items.length === 0 ? (
          <p className="text-sm text-zinc-500">Nothing recorded.</p>
        ) : (
          <ol className="space-y-4 border-l border-zinc-200 pl-5">
            {items.map((item) => (
              <ActivityStep key={item.id} item={item} showAppointment={false} />
            ))}
          </ol>
        )}
      </CardBody>
    </Card>
  );
}
