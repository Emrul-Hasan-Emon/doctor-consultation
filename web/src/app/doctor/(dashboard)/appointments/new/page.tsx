import { Suspense } from "react";
import { BookingView } from "@/apps/doctor/features/appointments/booking-view";

export const metadata = { title: "Book appointment" };

export default function Page() {
  return (
    <Suspense>
      <BookingView />
    </Suspense>
  );
}
