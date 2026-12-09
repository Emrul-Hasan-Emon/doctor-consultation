"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { FileText, Pencil, Printer } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ErrorState } from "@/shared/ui/empty-state";
import { DetailHero } from "@/shared/ui/detail-hero";
import { PageHeader } from "@/shared/ui/page-header";
import { formatDate, formatTime } from "@/shared/lib/format";
import { Spinner } from "@/shared/ui/spinner";
import { errorMessage } from "@/shared/lib/api";
import { useRxPortal } from "./portal";
import { draftOf, type Prescription } from "@/shared/prescription/editor-types";
import { PdfButton } from "./pdf-button";
import { PrescriptionSheet } from "./prescription-sheet";

export function PrescriptionView({ appointmentId }: { appointmentId: number }) {
  const { api, diagnosis, appointments } = useRxPortal();
  // ?n=2 shows the second prescription of the visit; none shows the latest.
  const n = Number(useSearchParams().get("n")) || undefined;
  const { data, error, refetch } = useQuery({
    queryKey: ["prescription", appointmentId, n ?? "latest"],
    queryFn: () =>
      api<Prescription>(`${diagnosis}/appointment/${appointmentId}`, {
        query: { sequence: n },
      }),
  });
  const back = {
    href: `${appointments}/${appointmentId}`,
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
        <DetailHero
          back={back}
          avatar={
            <span className="grid size-16 place-items-center rounded-2xl bg-teal-400/15 text-teal-300 ring-4 ring-white/15">
              <FileText className="size-8" aria-hidden />
            </span>
          }
          title={
            data.sequence > 1 ? `Prescription ${data.sequence}` : "Prescription"
          }
          lines={[
            data.status === "DRAFT" ? "Draft, not completed yet" : "Completed",
            `${formatDate(data.appointment.appointmentDate)}, ${formatTime(data.appointment.slotStartTime)}`,
          ]}
          actions={
            data.status === "DRAFT" ? (
              <Link href={`${appointments}/${appointmentId}/prescribe`}>
                <Button>
                  <Pencil className="size-4" aria-hidden />
                  Continue writing
                </Button>
              </Link>
            ) : (
              <div className="flex flex-wrap gap-2">
                <PdfButton diagnosisId={data.id} />
                <Button onClick={() => window.print()}>
                  <Printer className="size-4" aria-hidden />
                  Print
                </Button>
              </div>
            )
          }
        />
      </div>
      <PrescriptionSheet prescription={data} draft={draftOf(data)} />
    </>
  );
}
