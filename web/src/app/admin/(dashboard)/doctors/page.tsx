import { Suspense } from "react";
import { DoctorListView } from "@/apps/admin/features/doctors/doctor-list-view";

export const metadata = { title: "Doctors" };

export default function Page() {
  return (
    <Suspense>
      <DoctorListView />
    </Suspense>
  );
}
