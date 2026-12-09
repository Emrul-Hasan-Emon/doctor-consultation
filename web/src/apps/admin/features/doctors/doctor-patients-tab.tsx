"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UserPlus, Users } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { PanelCard } from "@/shared/ui/panel-card";
import { Person } from "@/shared/ui/avatar";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { bilingual, formatDate } from "@/shared/lib/format";
import type { DoctorPatientLink, Paginated } from "@/apps/admin/lib/types";

const columns: Column<DoctorPatientLink>[] = [
  {
    header: "Patient",
    cell: (p) => (
      <Link
        className="hover:text-teal-700"
        href={`/admin/patients/${p.patientId}`}
      >
        <Person name={p.name} sub={p.nameBN} src={p.profilePicUrl} />
      </Link>
    ),
  },
  { header: "Mobile", cell: (p) => p.mobile },
  {
    header: "Location",
    cell: (p) => bilingual(p.district?.name, p.district?.nameBN),
  },
  { header: "Linked", cell: (p) => formatDate(p.linkedAt) },
];

export function DoctorPatientsTab({ doctorId }: { doctorId: number }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const params = { page, limit: 10, search };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["doctor-patients", doctorId, params],
    queryFn: () =>
      api<Paginated<DoctorPatientLink>>(`admin/doctor/${doctorId}/patients`, {
        query: params,
      }),
    placeholderData: (prev) => prev,
  });

  return (
    <PanelCard
      icon={Users}
      title="Patients"
      description="Patients linked to this doctor."
      bodyClassName="p-0"
      actions={
        <Link href={`/admin/patients/new?doctorId=${doctorId}`}>
          <Button>
            <UserPlus className="size-4" aria-hidden />
            Create patient
          </Button>
        </Link>
      }
    >
      <div className="border-b border-zinc-100 p-4">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search patients"
        />
      </div>
      <DataTable
        columns={columns}
        rows={data?.items}
        rowKey={(p) => p.linkId}
        loading={isLoading || isFetching}
        error={error ? errorMessage(error) : null}
        onRetry={() => refetch()}
        empty={{
          title: "No patients linked to this doctor",
          description: "Create one here and it is linked to this doctor.",
        }}
      />
      {data && <Pagination meta={data.meta} onPage={setPage} />}
    </PanelCard>
  );
}
