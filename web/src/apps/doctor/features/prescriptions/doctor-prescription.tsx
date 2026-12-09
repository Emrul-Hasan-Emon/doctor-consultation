"use client";

import type { ReactNode } from "react";
import { api } from "@/apps/doctor/lib/api";
import { useIsStaff } from "@/apps/doctor/lib/queries";
import { RxPortalProvider } from "@/shared/prescription-editor/portal";
import { PrescriptionEditor } from "@/shared/prescription-editor/prescription-editor";
import { PrescriptionView } from "@/shared/prescription-editor/prescription-view";

function Portal({ children }: { children: ReactNode }) {
  const isStaff = useIsStaff();
  return (
    <RxPortalProvider
      value={{
        api,
        diagnosis: "doctor/diagnosis",
        catalog: "doctor/medicine",
        savedMedicines: "doctor/medicine/saved",
        scope: {},
        appointments: "/doctor/appointments",
        isStaff,
      }}
    >
      {children}
    </RxPortalProvider>
  );
}

export function DoctorPrescriptionEditor({
  appointmentId,
}: {
  appointmentId: number;
}) {
  return (
    <Portal>
      <PrescriptionEditor appointmentId={appointmentId} />
    </Portal>
  );
}

export function DoctorPrescriptionView({
  appointmentId,
}: {
  appointmentId: number;
}) {
  return (
    <Portal>
      <PrescriptionView appointmentId={appointmentId} />
    </Portal>
  );
}
