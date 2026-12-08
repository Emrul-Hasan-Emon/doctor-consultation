"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { ActiveBadge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/modal";
import { useToast } from "@/shared/ui/toast";
import { Select } from "@/shared/ui/input";
import { AsyncSelect } from "@/shared/forms/async-select";
import { Person } from "@/shared/ui/avatar";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { bilingual } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import type { DoctorStaff, Paginated } from "@/apps/admin/lib/types";
import { fetchDoctorOptions } from "./doctor-options";

const columns: Column<DoctorStaff>[] = [
  {
    header: "Name",
    cell: (s) => <Person name={s.name} sub={s.nameBN} src={s.profilePicUrl} />,
  },
  { header: "Doctor", cell: (s) => bilingual(s.doctor.name, s.doctor.nameBN) },
  { header: "Mobile", cell: (s) => s.mobile },
  { header: "Email", cell: (s) => s.email ?? "" },
  { header: "Status", cell: (s) => <ActiveBadge active={s.isActive} /> },
];

export function StaffListView() {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [removing, setRemoving] = useState<DoctorStaff | null>(null);
  const remove = useMutation({
    mutationFn: (id: number) =>
      api<void>(`admin/doctor-staff/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      toast.success("Staff deleted");
      await queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setRemoving(null),
  });
  const actions: Column<DoctorStaff> = {
    header: "",
    className: "text-right",
    cell: (s) => (
      <Button
        size="sm"
        variant="ghost"
        onClick={(e) => {
          // The row itself opens the editor.
          e.stopPropagation();
          setRemoving(s);
        }}
      >
        Delete
      </Button>
    ),
  };
  const p = useListParams();
  const search = p.get("search");
  const doctorId = p.get("doctorId");
  const doctorName = p.get("doctorName");
  const isActive = p.get("isActive");

  const params = { page: p.page, limit: 20, search, doctorId, isActive };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["staff", params],
    queryFn: () =>
      api<Paginated<DoctorStaff>>("admin/doctor-staff", { query: params }),
    placeholderData: (prev) => prev,
  });

  return (
    <>
      <PageHeader
        title="Doctor staff"
        description="Staff accounts working for doctors"
        actions={
          <Link href="/admin/staff/new">
            <Button>
              <Plus className="size-4" aria-hidden />
              Add staff
            </Button>
          </Link>
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4">
          <SearchInput
            value={search}
            onChange={(v) => p.set({ search: v })}
            placeholder="Search staff"
          />
          <div className="w-64">
            <AsyncSelect
              cacheKey="doctor-options"
              fetchOptions={fetchDoctorOptions}
              placeholder="All doctors"
              clearable
              value={
                doctorId
                  ? {
                      id: Number(doctorId),
                      label: doctorName || `Doctor #${doctorId}`,
                    }
                  : null
              }
              onChange={(o) => p.set({ doctorId: o?.id, doctorName: o?.label })}
            />
          </div>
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
          columns={[...columns, actions]}
          rows={data?.items}
          rowKey={(s) => s.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          onRowClick={(s) => router.push(`/admin/staff/${s.id}/edit`)}
          empty={{ title: "No staff found" }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>
      <ConfirmDialog
        open={!!removing}
        title="Delete staff"
        danger
        confirmLabel="Delete"
        loading={remove.isPending}
        message={`${removing?.name ?? ""} can no longer sign in. Their mobile number can be used again.`}
        onConfirm={() => removing && remove.mutate(removing.id)}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
