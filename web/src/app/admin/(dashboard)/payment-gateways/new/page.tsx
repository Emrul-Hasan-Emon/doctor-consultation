import type { Metadata } from "next";
import { PaymentGatewayCreateView } from "@/apps/admin/features/payment-gateways/payment-gateway-create-view";

export const metadata: Metadata = { title: "New payment gateway" };

export default function Page() {
  return <PaymentGatewayCreateView />;
}
