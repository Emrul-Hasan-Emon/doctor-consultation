import { Suspense } from "react";
import { DailyView } from "@/apps/admin/features/schedules/daily-view";

export const metadata = { title: "Daily schedule" };

export default function SchedulesPage() {
  return (
    <Suspense>
      <DailyView />
    </Suspense>
  );
}
