"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { ExportButton } from "@/shared/ui/export-button";
import { PageHeader } from "@/shared/ui/page-header";
import { BulkSwitchBar } from "@/apps/admin/features/bulk/bulk-switch-bar";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { ActiveBadge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Select } from "@/shared/ui/input";
import { Person } from "@/shared/ui/avatar";
import { api, download, errorMessage } from "@/apps/admin/lib/api";
import { bilingual, formatMoney } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import type { DoctorListItem, Paginated, Ref } from "@/apps/admin/lib/types";
import { DOCTOR_STATUS, DoctorStatusBadge } from "./doctor-status";

const columns: Column<DoctorListItem>[] = [
  {
    header: "Name",
    cell: (d) => (
      <Person
        name={d.name}
        sub={d.degrees.map((x) => x.name).join(", ") || d.nameBN}
        src={d.profilePicUrl}
      />
    ),
  },
  {
    header: "Specialities",
    cell: (d) => d.specialities.map((s) => s.name).join(", "),
  },
  { header: "Mobile", cell: (d) => d.mobile },
  { header: "Fee", cell: (d) => formatMoney(d.fee) },
  { header: "Chambers", cell: (d) => d.chamberCount },
  { header: "Approval", cell: (d) => <DoctorStatusBadge status={d.status} /> },
  { header: "Active", cell: (d) => <ActiveBadge active={d.isActive} /> },
];

export function DoctorListView() {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string | number>>(new Set());
  const p = useListParams();
  const search = p.get("search");
  const specialityId = p.get("specialityId");
  const isActive = p.get("isActive");
  const status = p.get("status");

  const specialities = useQuery({
    queryKey: ["speciality-options"],
    queryFn: () => api<Ref[]>("admin/speciality/options"),
    staleTime: 5 * 60_000,
  });

  const params = {
    page: p.page,
    limit: 20,
    search,
    specialityId,
    isActive,
    status,
  };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["doctors", params],
    queryFn: () =>
      api<Paginated<DoctorListItem>>("admin/doctor", { query: params }),
    placeholderData: (prev) => prev,
  });

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Manage doctor profiles and accounts"
        actions={
          <>
            <ExportButton
              onExport={() =>
                download("admin/report/doctors.csv", params, "doctors.csv")
              }
            />
            <Link href="/admin/doctors/new">
              <Button>
                <Plus className="size-4" aria-hidden />
                Add doctor
              </Button>
            </Link>
          </>
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4">
          <SearchInput
            value={search}
            onChange={(v) => p.set({ search: v })}
            placeholder="Search name, mobile, BMDC"
          />
          <Select
            aria-label="Speciality"
            className="w-48"
            value={specialityId}
            onChange={(e) => p.set({ specialityId: e.target.value })}
          >
            <option value="">All specialities</option>
            {specialities.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {bilingual(s.name, s.nameBN)}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Approval"
            className="w-40"
            value={status}
            onChange={(e) => p.set({ status: e.target.value })}
          >
            <option value="">All approvals</option>
            {Object.entries(DOCTOR_STATUS).map(([value, s]) => (
              <option key={value} value={value}>
                {s.label}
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
        <BulkSwitchBar
          kind="doctor"
          ids={[...selected].map(Number)}
          queryKey="doctors"
          onDone={() => setSelected(new Set())}
        />
        <DataTable
          selection={{ selected, onChange: setSelected }}
          columns={columns}
          rows={data?.items}
          rowKey={(d) => d.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          onRowClick={(d) => router.push(`/admin/doctors/${d.id}`)}
          empty={{
            title: "No doctors found",
            description: "Try different filters or add a doctor.",
          }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>
    </>
  );
}
