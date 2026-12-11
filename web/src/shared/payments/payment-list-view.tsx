"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { errorMessage, type Api } from "@/shared/lib/api";
import { formatDate, formatMoney, formatTime } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import type { Paginated } from "@/shared/lib/types";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Input, Select } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { PaymentStatusBadge } from "./payment-badge";
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  type PaymentListItem,
  type PaymentMethod,
  type PaymentStatus,
} from "./types";
import { T } from "@/shared/i18n/translate";

/**
 * The payments of a portal. It only shows and filters: a payment is opened and
 * changed on its appointment, so a click goes there.
 */
export function PaymentListView({
  portal,
  api,
  appointmentHref,
}: {
  portal: "admin" | "doctor" | "patient";
  api: Api;
  appointmentHref: (appointmentId: number) => string;
}) {
  const router = useRouter();
  const p = useListParams();
  const search = p.get("search");
  const status = p.get("status");
  const method = p.get("method");
  const gatewayId = p.get("gatewayId");
  const from = p.get("from");
  const to = p.get("to");
  const patientView = portal === "patient";

  const gateways = useQuery({
    queryKey: ["payment-gateways", "options"],
    queryFn: () =>
      api<{ id: number; name: string }[]>("admin/payment-gateway/options"),
    enabled: portal === "admin",
  });

  const params = {
    page: p.page,
    limit: 20,
    search: patientView ? "" : search,
    status,
    method,
    gatewayId,
    from,
    to,
  };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["payments", portal, params],
    queryFn: () =>
      api<Paginated<PaymentListItem>>(`${portal}/payment`, { query: params }),
    placeholderData: (prev) => prev,
  });

  const columns: Column<PaymentListItem>[] = [
    {
      header: "Appointment",
      cell: (r) => (
        <span className="whitespace-nowrap">
          <span className="block font-semibold text-zinc-800">
            {formatDate(r.appointmentDate)}
          </span>
          <span className="block text-xs text-zinc-500">
            {formatTime(r.slotStartTime)}, <T>serial</T> {r.slotNumber}
          </span>
        </span>
      ),
    },
    ...(patientView
      ? []
      : [
          {
            header: "Patient",
            cell: (r: PaymentListItem) => (
              <span>
                <span className="block font-medium text-zinc-800">
                  {r.patientName}
                </span>
                <span className="block text-xs text-zinc-500">
                  {r.patientMobile}
                </span>
              </span>
            ),
          },
        ]),
    ...(portal === "doctor"
      ? []
      : [{ header: "Doctor", cell: (r: PaymentListItem) => r.doctorName }]),
    {
      header: "Where",
      cell: (r) => (
        <T>{r.chamberType === "ONLINE" ? "Online" : r.chamberName}</T>
      ),
    },
    { header: "Amount", cell: (r) => formatMoney(r.amount) },
    {
      header: "Method",
      cell: (r) => (
        <span>
          <T>{r.method ? PAYMENT_METHOD_LABEL[r.method] : "–"}</T>
          {r.gatewayName && (
            <span className="block text-xs text-zinc-500">{r.gatewayName}</span>
          )}
        </span>
      ),
    },
    { header: "Status", cell: (r) => <PaymentStatusBadge status={r.status} /> },
    {
      header: "Paid on",
      cell: (r) => (r.paidAt ? formatDate(r.paidAt.slice(0, 10)) : "–"),
    },
  ];

  return (
    <>
      <PageHeader
        title="Payments"
        description={
          patientView
            ? "What you have paid, and what is still due"
            : "Select a payment to open its appointment, where it can be changed"
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4">
          {!patientView && (
            <SearchInput
              value={search}
              onChange={(v) => p.set({ search: v })}
              placeholder="Patient name, mobile or transaction"
            />
          )}
          <Select
            aria-label="Payment status"
            className="w-40"
            value={status}
            onChange={(e) => p.set({ status: e.target.value })}
          >
            <option value="">
              <T>All statuses</T>
            </option>
            {(Object.keys(PAYMENT_STATUS_LABEL) as PaymentStatus[]).map((s) => (
              <option key={s} value={s}>
                <T>{PAYMENT_STATUS_LABEL[s]}</T>
              </option>
            ))}
          </Select>
          <Select
            aria-label="Payment method"
            className="w-48"
            value={method}
            onChange={(e) => p.set({ method: e.target.value })}
          >
            <option value="">
              <T>All methods</T>
            </option>
            {(Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]).map((m) => (
              <option key={m} value={m}>
                <T>{PAYMENT_METHOD_LABEL[m]}</T>
              </option>
            ))}
          </Select>
          {portal === "admin" && (
            <Select
              aria-label="Gateway"
              className="w-44"
              value={gatewayId}
              onChange={(e) => p.set({ gatewayId: e.target.value })}
            >
              <option value="">All gateways</option>
              {gateways.data?.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </Select>
          )}
          <label className="flex items-center gap-2 text-sm text-zinc-600">
            <T>From</T>
            <Input
              type="date"
              aria-label="Appointment date from"
              className="w-40"
              value={from}
              onChange={(e) => p.set({ from: e.target.value })}
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-600">
            <T>To</T>
            <Input
              type="date"
              aria-label="Appointment date to"
              className="w-40"
              value={to}
              onChange={(e) => p.set({ to: e.target.value })}
            />
          </label>
        </div>
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(r) => r.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          onRowClick={(r) => router.push(appointmentHref(r.appointmentId))}
          empty={{
            title: "No payments found",
            description: "Try changing the filters.",
          }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>
    </>
  );
}
