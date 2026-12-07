import { Suspense } from "react";
import { DoctorActivityView } from "@/apps/doctor/features/activity/activity-view";

export const metadata = { title: "Activity" };

export default function ActivityPage() {
  return (
    <Suspense>
      <DoctorActivityView />
    </Suspense>
  );
}
