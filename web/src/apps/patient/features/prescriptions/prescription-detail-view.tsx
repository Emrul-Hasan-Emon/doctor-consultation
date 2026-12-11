"use client";

import { useQuery } from "@tanstack/react-query";
import { FileText, Printer } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { DetailHero } from "@/shared/ui/detail-hero";
import { ErrorState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { formatDate, formatTime } from "@/shared/lib/format";
import { draftOf, type Prescription } from "@/shared/prescription/editor-types";
import { PdfButton } from "@/shared/prescription-editor/pdf-button";
import { RxPortalProvider } from "@/shared/prescription-editor/portal";
import { PrescriptionSheet } from "@/shared/prescription-editor/prescription-sheet";
import { api, errorMessage } from "@/apps/patient/lib/api";
import { useT } from "@/shared/i18n/translate";

const BACK = { href: "/patient/prescriptions", label: "Prescriptions" };

/** One finished prescription, as the doctor wrote it, to read, print or save. */
export function PrescriptionDetailView({ id }: { id: number }) {
  const t = useT();
  const { data, error, refetch } = useQuery({
    queryKey: ["prescription", id],
    queryFn: () => api<Prescription>(`patient/prescription/${id}`),
  });

  if (error)
    return (
      <>
        <PageHeader title="Prescription" back={BACK} />
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </>
    );
  if (!data) return <Spinner />;

  return (
    <RxPortalProvider
      value={{
        api,
        diagnosis: "patient/prescription",
        catalog: "",
        savedMedicines: "",
        scope: {},
        appointments: "/patient/appointments",
        isStaff: false,
      }}
    >
      <div className="print:hidden">
        <DetailHero
          back={BACK}
          avatar={
            <span className="grid size-16 place-items-center rounded-2xl bg-teal-400/15 text-teal-300 ring-4 ring-white/15">
              <FileText className="size-8" aria-hidden />
            </span>
          }
          title={
            data.sequence > 1
              ? `${t("Prescription")} ${data.sequence}`
              : t("Prescription")
          }
          lines={[
            `${formatDate(data.appointment.appointmentDate)}, ${formatTime(data.appointment.slotStartTime)}`,
          ]}
          actions={
            <div className="flex flex-wrap gap-2">
              <PdfButton diagnosisId={data.id} />
              <Button onClick={() => window.print()}>
                <Printer className="size-4" aria-hidden />
                Print
              </Button>
            </div>
          }
        />
      </div>
      <PrescriptionSheet prescription={data} draft={draftOf(data)} />
    </RxPortalProvider>
  );
}
