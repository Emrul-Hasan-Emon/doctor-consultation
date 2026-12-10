"use client";

import { api } from "@/apps/patient/lib/api";
import { PaymentListView } from "@/shared/payments/payment-list-view";

export function PaymentsView() {
  return (
    <PaymentListView
      portal="patient"
      api={api}
      appointmentHref={(id) => `/patient/appointments/${id}`}
    />
  );
}
