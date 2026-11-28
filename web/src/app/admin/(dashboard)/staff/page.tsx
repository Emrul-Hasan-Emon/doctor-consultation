import { Suspense } from "react";
import { StaffListView } from "@/apps/admin/features/doctor-staff/staff-list-view";

export const metadata = { title: "Doctor staff" };

export default function Page() {
  return (
    <Suspense>
      <StaffListView />
    </Suspense>
  );
}
