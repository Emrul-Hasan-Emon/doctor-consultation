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
import {
  useDistricts,
  useDivisions,
} from "@/apps/admin/components/select-options";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { useListParams } from "@/shared/lib/use-list-params";
import type { Hospital, Paginated } from "@/apps/admin/lib/types";

const columns: Column<Hospital>[] = [
  {
    header: "Name",
    cell: (h) => <Person name={h.name} sub={h.nameBN} src={h.imageUrl} />,
  },
  {
    header: "Location",
    cell: (h) =>
      [h.subArea?.name, h.area?.name, h.district.name, h.division.name]
        .filter(Boolean)
        .join(", "),
  },
  { header: "Status", cell: (h) => <ActiveBadge active={h.isActive} /> },
];

export function HospitalListView() {
  const router = useRouter();
  const p = useListParams();
  const search = p.get("search");
  const isActive = p.get("isActive");
  const divisionId = p.get("divisionId");
  const districtId = p.get("districtId");

  const divisions = useDivisions();
  const districts = useDistricts(divisionId ? Number(divisionId) : null);

  const params = {
    page: p.page,
    limit: 20,
    search,
    isActive,
    divisionId,
    districtId,
  };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["hospitals", params],
    queryFn: () =>
      api<Paginated<Hospital>>("admin/hospital", { query: params }),
    placeholderData: (prev) => prev,
  });

  return (
    <>
      <PageHeader
        title="Hospitals"
        description="Hospitals where doctors hold chambers"
        actions={
          <Link href="/admin/hospitals/new">
            <Button>
              <Plus className="size-4" aria-hidden />
              New hospital
            </Button>
          </Link>
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4">
          <SearchInput
            value={search}
            onChange={(v) => p.set({ search: v })}
            placeholder="Search hospitals"
          />
          <Select
            aria-label="Division"
            className="w-44"
            value={divisionId}
            onChange={(e) =>
              p.set({ divisionId: e.target.value, districtId: null })
            }
          >
            <option value="">All divisions</option>
            {divisions.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="District"
            className="w-44"
            value={districtId}
            disabled={!divisionId}
            onChange={(e) => p.set({ districtId: e.target.value })}
          >
            <option value="">All districts</option>
            {districts.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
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
          rowKey={(h) => h.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          onRowClick={(h) => router.push(`/admin/hospitals/${h.id}/edit`)}
          empty={{
            title: "No hospitals found",
            description: "Try changing the filters or add a hospital.",
          }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>
    </>
  );
}
