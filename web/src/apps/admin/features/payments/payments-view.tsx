"use client";

import { api } from "@/apps/admin/lib/api";
import { PaymentListView } from "@/shared/payments/payment-list-view";

export function PaymentsView() {
  return (
    <PaymentListView
      portal="admin"
      api={api}
      appointmentHref={(id) => `/admin/appointments/${id}`}
    />
  );
}
