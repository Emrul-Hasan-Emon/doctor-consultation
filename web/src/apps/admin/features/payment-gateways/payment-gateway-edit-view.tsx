"use client";

import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { ErrorState } from "@/shared/ui/empty-state";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { PaymentGateway } from "@/apps/admin/lib/types";
import { PaymentGatewayForm } from "./payment-gateway-form";

export function PaymentGatewayEditView({ id }: { id: string }) {
  const { data, error, refetch } = useQuery({
    queryKey: ["payment-gateway", id],
    queryFn: () => api<PaymentGateway>(`admin/payment-gateway/${id}`),
  });

  return (
    <>
      <PageHeader
        title={data ? `Edit ${data.name}` : "Edit payment gateway"}
        back={{ href: "/admin/payment-gateways", label: "Payment gateways" }}
      />
      {error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : !data ? (
        <Spinner />
      ) : (
        <PaymentGatewayForm gateway={data} />
      )}
    </>
  );
}
