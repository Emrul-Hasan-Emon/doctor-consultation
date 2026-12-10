import type { Metadata } from "next";
import { PaymentGatewayEditView } from "@/apps/admin/features/payment-gateways/payment-gateway-edit-view";

export const metadata: Metadata = { title: "Edit payment gateway" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PaymentGatewayEditView id={id} />;
}
