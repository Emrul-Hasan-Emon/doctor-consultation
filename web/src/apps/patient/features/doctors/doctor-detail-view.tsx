"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Avatar } from "@/shared/ui/avatar";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { DescriptionList } from "@/shared/ui/description-list";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { bilingual, formatDate } from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/patient/lib/api";
import type { PatientDoctor, PrescriptionItem } from "@/apps/patient/lib/types";
import { T, useT } from "@/shared/i18n/translate";

/** One of the patient's doctors: who they are, and what they wrote for you. */
export function DoctorDetailView({ id }: { id: number }) {
  const t = useT();
  const doctor = useQuery({
    queryKey: ["doctor", id],
    queryFn: () => api<PatientDoctor>(`patient/doctor/${id}`),
  });
  const rx = useQuery({
    queryKey: ["prescriptions", "doctor", id],
    queryFn: () =>
      api<{ items: PrescriptionItem[] }>("patient/prescription", {
        query: { doctorId: id, limit: 20 },
      }),
  });

  if (doctor.isLoading) return <Spinner />;
  if (doctor.error || !doctor.data)
    return (
      <ErrorState
        message={errorMessage(doctor.error)}
        onRetry={() => doctor.refetch()}
      />
    );
  const d = doctor.data;
  return (
    <>
      <PageHeader
        title={bilingual(d.name, d.nameBN)}
        back={{ href: "/patient/doctors", label: "My doctor" }}
      />
      <Card className="mb-6">
        <CardBody className="flex gap-4">
          <Avatar name={d.name} src={d.profilePicUrl} className="size-20" />
          <div className="min-w-0 flex-1">
            <DescriptionList
              items={[
                {
                  label: "Speciality",
                  value: d.specialities.map((s) => s.name).join(", "),
                },
                {
                  label: "Degrees",
                  value: d.degrees.map((x) => x.name).join(", "),
                },
                {
                  label: "Working at",
                  value: d.workingAt
                    ? bilingual(d.workingAt, d.workingAtBN)
                    : null,
                },
                {
                  label: "Experience",
                  value:
                    d.experience === null
                      ? null
                      : t("{n} years", { n: d.experience }),
                },
                {
                  label: "About",
                  value: d.biography
                    ? bilingual(d.biography, d.biographyBN)
                    : null,
                },
              ]}
            />
          </div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Prescriptions from this doctor" />
        {!rx.data?.items.length ? (
          <EmptyState title="No prescriptions yet" />
        ) : (
          <ul className="divide-y divide-zinc-100">
            {rx.data.items.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/patient/prescriptions/${p.id}`}
                  className="flex items-center justify-between px-5 py-3 text-sm hover:bg-zinc-50"
                >
                  <span className="font-semibold text-teal-700">
                    <T>Prescription</T>
                    {p.sequence > 1 ? ` ${p.sequence}` : ""}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {formatDate(p.appointmentDate)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
