"use client";

import { api } from "@/apps/doctor/lib/api";
import { PaymentListView } from "@/shared/payments/payment-list-view";

export function PaymentsView() {
  return (
    <PaymentListView
      portal="doctor"
      api={api}
      appointmentHref={(id) => `/doctor/appointments/${id}`}
    />
  );
}
