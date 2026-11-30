import { Suspense } from "react";
import { AppointmentsView } from "@/apps/doctor/features/appointments/appointments-view";

export const metadata = { title: "Appointments" };

export default function Page() {
  return (
    <Suspense>
      <AppointmentsView />
    </Suspense>
  );
}
