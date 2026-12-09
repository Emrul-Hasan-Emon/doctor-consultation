"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  CalendarPlus,
  ClipboardList,
  MapPin,
  Phone,
  UserCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Avatar } from "@/shared/ui/avatar";
import { DetailHero } from "@/shared/ui/detail-hero";
import { PageHeader } from "@/shared/ui/page-header";
import { PanelCard } from "@/shared/ui/panel-card";
import { DocumentsPanel } from "@/shared/documents/documents-panel";
import { DescriptionList } from "@/shared/ui/description-list";
import { ErrorState } from "@/shared/ui/empty-state";
import { Pagination } from "@/shared/ui/pagination";
import { Spinner } from "@/shared/ui/spinner";
import { ActiveBadge } from "@/shared/ui/badge";
import { bilingual, formatDate } from "@/shared/lib/format";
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
      <DetailHero
        back={back}
        avatar={
          <Avatar
            name={p.name}
            src={p.profilePicUrl}
            className="size-20 rounded-2xl text-2xl ring-4 ring-white/15"
          />
        }
        title={bilingual(p.name, p.nameBN)}
        badges={<ActiveBadge active={p.isActive} />}
        lines={[p.mobile, bilingual(p.district?.name, p.district?.nameBN)]}
        stats={[
          { icon: Phone, label: "Mobile", value: p.mobile },
          {
            icon: MapPin,
            label: "District",
            value: bilingual(p.district?.name, p.district?.nameBN),
          },
          {
            icon: ClipboardList,
            label: "Appointments with you",
            value: visits.data?.meta.total,
          },
          {
            icon: UserCheck,
            label: "On your list since",
            value: formatDate(p.linkedAt.slice(0, 10)),
          },
        ]}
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
        <PanelCard icon={UserRound} title="Details" bodyClassName="p-5">
          <>
            <DescriptionList
              items={[
                { label: "Mobile", value: p.mobile },
                {
                  label: "Division",
                  value: bilingual(p.division?.name, p.division?.nameBN),
                },
                {
                  label: "District",
                  value: bilingual(p.district?.name, p.district?.nameBN),
                },
                { label: "Address", value: bilingual(p.address, p.addressBN) },
                { label: "Status", value: p.isActive ? "Active" : "Inactive" },
              ]}
            />
          </>
        </PanelCard>
        <PanelCard
          icon={ClipboardList}
          title="Appointments with you"
          bodyClassName="p-0"
        >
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
        </PanelCard>
        <DocumentsPanel
          api={api}
          base="doctor/document"
          patientId={p.id}
          title="Medical documents from your consultations"
        />
      </div>
    </>
  );
}
