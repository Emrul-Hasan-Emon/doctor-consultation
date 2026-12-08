"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { Person } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { bilingual, formatDate } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import type { Paginated } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import type { DoctorPatient } from "@/apps/doctor/lib/types";

const columns: Column<DoctorPatient>[] = [
  {
    header: "Patient",
    cell: (p) => (
      <Link href={`/doctor/patients/${p.id}`}>
        <Person name={p.name} sub={p.nameBN} src={p.profilePicUrl} />
      </Link>
    ),
  },
  { header: "Mobile", cell: (p) => p.mobile },
  {
    header: "District",
    cell: (p) => bilingual(p.district.name, p.district.nameBN),
  },
  // The date part of the moment, as Dhaka saw it.
  {
    header: "On your list since",
    cell: (p) =>
      formatDate(
        new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
          new Date(p.linkedAt),
        ),
      ),
  },
];

export function PatientsView() {
  const router = useRouter();
  const { get, page, set } = useListParams();
  const search = get("search");
  const query = { page, limit: 20, search };

  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["patients", query],
    queryFn: () => api<Paginated<DoctorPatient>>("doctor/patient", { query }),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader
        title="Patients"
        description="The patients linked to you."
        actions={
          <Link href="/doctor/patients/new">
            <Button>
              <UserPlus className="size-4" aria-hidden />
              Add patient
            </Button>
          </Link>
        }
      />
      <Card className="overflow-hidden">
        <div className="border-b border-zinc-100 px-5 py-4">
          <SearchInput
            value={search}
            onChange={(v) => set({ search: v })}
            placeholder="Name or mobile"
          />
        </div>
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(p) => p.id}
          loading={isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          empty={{ title: search ? "No patient found" : "No patients yet" }}
          onRowClick={(p) => router.push(`/doctor/patients/${p.id}`)}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(p) => set({ page: p })} />
        )}
      </Card>
    </>
  );
}
