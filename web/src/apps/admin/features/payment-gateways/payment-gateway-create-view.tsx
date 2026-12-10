"use client";

import { PageHeader } from "@/shared/ui/page-header";
import { PaymentGatewayForm } from "./payment-gateway-form";

export function PaymentGatewayCreateView() {
  return (
    <>
      <PageHeader
        title="New payment gateway"
        back={{ href: "/admin/payment-gateways", label: "Payment gateways" }}
      />
      <PaymentGatewayForm />
    </>
  );
}
