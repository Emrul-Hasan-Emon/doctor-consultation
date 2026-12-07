import { Suspense } from "react";
import { AdminActivityView } from "@/apps/admin/features/activity/activity-view";

export const metadata = { title: "Activity" };

export default function ActivityPage() {
  return (
    <Suspense>
      <AdminActivityView />
    </Suspense>
  );
}
