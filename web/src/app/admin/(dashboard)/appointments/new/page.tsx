import { Suspense } from "react";
import { BookingWizard } from "@/apps/admin/features/appointments/booking-wizard";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Book appointment" };

export default function NewAppointmentPage() {
  return (
    <Suspense>
      <FreshOnReturn>
        <BookingWizard />
      </FreshOnReturn>
    </Suspense>
  );
}
