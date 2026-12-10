import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentGatewayListView } from "@/apps/admin/features/payment-gateways/payment-gateway-list-view";

export const metadata: Metadata = { title: "Payment gateways" };

export default function Page() {
  return (
    <Suspense>
      <PaymentGatewayListView />
    </Suspense>
  );
}
