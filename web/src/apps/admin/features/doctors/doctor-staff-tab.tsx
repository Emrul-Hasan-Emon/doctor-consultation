"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UserCog } from "lucide-react";
import { PanelCard } from "@/shared/ui/panel-card";
import { Person } from "@/shared/ui/avatar";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Pagination } from "@/shared/ui/pagination";
import { ActiveBadge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { DoctorStaff, Paginated } from "@/apps/admin/lib/types";

const columns: Column<DoctorStaff>[] = [
  {
    header: "Name",
    cell: (s) => <Person name={s.name} sub={s.nameBN} src={s.profilePicUrl} />,
  },
  { header: "Mobile", cell: (s) => s.mobile },
  { header: "Email", cell: (s) => s.email ?? "" },
  { header: "Status", cell: (s) => <ActiveBadge active={s.isActive} /> },
];

export function DoctorStaffTab({ doctorId }: { doctorId: number }) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const params = { page, limit: 10, doctorId };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["doctor-staff", params],
    queryFn: () =>
      api<Paginated<DoctorStaff>>("admin/doctor-staff", { query: params }),
    placeholderData: (prev) => prev,
  });

  return (
    <PanelCard
      icon={UserCog}
      title="Staff"
      description="People who work for this doctor."
      bodyClassName="p-0"
      actions={
        <Link href={`/admin/staff/new?doctorId=${doctorId}`}>
          <Button size="sm">Add staff</Button>
        </Link>
      }
    >
      <DataTable
        columns={columns}
        rows={data?.items}
        rowKey={(s) => s.id}
        loading={isLoading || isFetching}
        error={error ? errorMessage(error) : null}
        onRetry={() => refetch()}
        onRowClick={(s) => router.push(`/admin/staff/${s.id}/edit`)}
        empty={{ title: "No staff for this doctor" }}
      />
      {data && <Pagination meta={data.meta} onPage={setPage} />}
    </PanelCard>
  );
}
