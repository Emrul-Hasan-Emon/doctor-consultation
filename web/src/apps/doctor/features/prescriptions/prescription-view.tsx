"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Pencil, Printer } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ErrorState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { draftOf, type Prescription } from "@/apps/doctor/lib/prescription";
import { PrescriptionSheet } from "./prescription-sheet";

export function PrescriptionView({ appointmentId }: { appointmentId: number }) {
  const { data, error, refetch } = useQuery({
    queryKey: ["prescription", appointmentId],
    queryFn: () =>
      api<Prescription>(`doctor/diagnosis/appointment/${appointmentId}`),
  });
  const back = {
    href: `/doctor/appointments/${appointmentId}`,
    label: "Appointment",
  };

  if (error)
    return (
      <>
        <PageHeader title="Prescription" back={back} />
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </>
    );
  if (!data) return <Spinner />;

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title="Prescription"
          back={back}
          actions={
            data.status === "DRAFT" ? (
              <Link href={`/doctor/appointments/${appointmentId}/prescribe`}>
                <Button>
                  <Pencil className="size-4" aria-hidden />
                  Continue writing
                </Button>
              </Link>
            ) : (
              <Button onClick={() => window.print()}>
                <Printer className="size-4" aria-hidden />
                Print or save as PDF
              </Button>
            )
          }
        />
      </div>
      <Card className="print:border-0 print:shadow-none">
        <PrescriptionSheet prescription={data} draft={draftOf(data)} />
      </Card>
    </>
  );
}
