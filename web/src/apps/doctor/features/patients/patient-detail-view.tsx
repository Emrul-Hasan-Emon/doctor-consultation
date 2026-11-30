"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { DescriptionList } from "@/shared/ui/description-list";
import { ErrorState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { Spinner } from "@/shared/ui/spinner";
import { bilingual } from "@/shared/lib/format";
import type { Paginated } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { AppointmentTable } from "@/apps/doctor/features/appointments/appointment-table";
import type { DoctorAppointment, DoctorPatient } from "@/apps/doctor/lib/types";

/** Read only: doctors cannot edit or delete patients. */
export function PatientDetailView({ id }: { id: number }) {
  const [page, setPage] = useState(1);
  const patient = useQuery({
    queryKey: ["patient", id],
    queryFn: () => api<DoctorPatient>(`doctor/patient/${id}`),
  });
  const query = { patientId: id, page, limit: 10 };
  const visits = useQuery({
    queryKey: ["appointments", query],
    queryFn: () =>
      api<Paginated<DoctorAppointment>>("doctor/appointment", { query }),
    placeholderData: keepPreviousData,
    enabled: !!patient.data,
  });

  const back = { href: "/doctor/patients", label: "Patients" };
  if (patient.isLoading) return <Spinner />;
  const p = patient.data;
  if (!p)
    return (
      <>
        <PageHeader title="Patient" back={back} />
        <ErrorState
          message={errorMessage(patient.error)}
          onRetry={() => patient.refetch()}
        />
      </>
    );

  return (
    <>
      <PageHeader
        title={bilingual(p.name, p.nameBN)}
        description={p.mobile}
        back={back}
        actions={
          p.isActive && (
            <Link href={`/doctor/appointments/new?patientId=${p.id}`}>
              <Button>
                <CalendarPlus className="size-4" aria-hidden />
                Book appointment
              </Button>
            </Link>
          )
        }
      />
      <div className="space-y-6">
        <Card>
          <CardHeader title="Details" />
          <CardBody>
            <DescriptionList
              items={[
                { label: "Mobile", value: p.mobile },
                {
                  label: "Division",
                  value: bilingual(p.division.name, p.division.nameBN),
                },
                {
                  label: "District",
                  value: bilingual(p.district.name, p.district.nameBN),
                },
                { label: "Address", value: bilingual(p.address, p.addressBN) },
                { label: "Status", value: p.isActive ? "Active" : "Inactive" },
              ]}
            />
          </CardBody>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader title="Appointments with you" />
          <AppointmentTable
            hidePatient
            rows={visits.data?.items}
            loading={visits.isFetching}
            error={visits.error ? errorMessage(visits.error) : null}
            onRetry={() => visits.refetch()}
            emptyTitle="No appointments yet"
          />
          {visits.data && (
            <Pagination meta={visits.data.meta} onPage={setPage} />
          )}
        </Card>
      </div>
    </>
  );
}
