import { Suspense, type ReactNode } from "react";
import { PatientShell } from "@/apps/patient/components/patient-shell";
import { Spinner } from "@/shared/ui/spinner";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Spinner />}>
      <PatientShell>{children}</PatientShell>
    </Suspense>
  );
}
