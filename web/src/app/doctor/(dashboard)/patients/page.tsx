import { Suspense } from "react";
import { PatientsView } from "@/apps/doctor/features/patients/patients-view";

export const metadata = { title: "Patients" };

export default function Page() {
  return (
    <Suspense>
      <PatientsView />
    </Suspense>
  );
}
