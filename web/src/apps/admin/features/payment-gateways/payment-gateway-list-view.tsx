"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Pagination } from "@/shared/ui/pagination";
import { PageHeader } from "@/shared/ui/page-header";
import { SearchInput } from "@/shared/ui/search-input";
import { Select } from "@/shared/ui/input";
import { Person } from "@/shared/ui/avatar";
import { ActiveBadge } from "@/shared/ui/badge";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { formatDateTime } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import type { PaymentGateway, Paginated } from "@/apps/admin/lib/types";

const columns: Column<PaymentGateway>[] = [
  {
    header: "Name",
    cell: (g) => <Person name={g.name} sub={g.slug} src={g.iconUrl} />,
  },
  {
    header: "Description",
    cell: (g) => (
      <span className="line-clamp-2 max-w-md text-zinc-600">
        {g.description ?? "–"}
      </span>
    ),
  },
  { header: "Status", cell: (g) => <ActiveBadge active={g.isActive} /> },
  {
    header: "Last updated",
    cell: (g) => (
      <span className="whitespace-nowrap text-xs text-zinc-500">
        {formatDateTime(g.updatedAt)}
        {(g.updaterName ?? g.creatorName)
          ? ` by ${g.updaterName ?? g.creatorName}`
          : ""}
      </span>
    ),
  },
];

export function PaymentGatewayListView() {
  const router = useRouter();
  const p = useListParams();
  const search = p.get("search");
  const isActive = p.get("isActive");

  const params = { page: p.page, limit: 20, search, isActive };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["payment-gateways", params],
    queryFn: () =>
      api<Paginated<PaymentGateway>>("admin/payment-gateway", {
        query: params,
      }),
    placeholderData: (prev) => prev,
  });

  return (
    <>
      <PageHeader
        title="Payment gateways"
        description="The ways patients can pay online"
        actions={
          <Link href="/admin/payment-gateways/new">
            <Button>
              <Plus className="size-4" aria-hidden />
              New gateway
            </Button>
          </Link>
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4">
          <SearchInput
            value={search}
            onChange={(v) => p.set({ search: v })}
            placeholder="Search payment gateways"
          />
          <Select
            aria-label="Status"
            className="w-36"
            value={isActive}
            onChange={(e) => p.set({ isActive: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Select>
        </div>
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(g) => g.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          onRowClick={(g) =>
            router.push(`/admin/payment-gateways/${g.id}/edit`)
          }
          empty={{
            title: "No payment gateways found",
            description: "Try changing the filters or add a gateway.",
          }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>
    </>
  );
}
