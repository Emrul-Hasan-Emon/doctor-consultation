import { Suspense } from "react";
import { BookingView } from "@/apps/doctor/features/appointments/booking-view";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Book appointment" };

export default function Page() {
  return (
    <Suspense>
      <FreshOnReturn>
        <BookingView />
      </FreshOnReturn>
    </Suspense>
  );
}
