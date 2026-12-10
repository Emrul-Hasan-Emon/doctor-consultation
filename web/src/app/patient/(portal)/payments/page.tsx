import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentsView } from "@/apps/patient/features/payments/payments-view";

export const metadata: Metadata = { title: "Payments" };

export default function Page() {
  return (
    <Suspense>
      <PaymentsView />
    </Suspense>
  );
}
