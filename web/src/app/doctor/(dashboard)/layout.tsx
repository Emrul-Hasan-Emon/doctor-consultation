import { Suspense, type ReactNode } from "react";
import { DoctorShell } from "@/apps/doctor/components/doctor-shell";
import { Spinner } from "@/shared/ui/spinner";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Spinner />}>
      <DoctorShell>{children}</DoctorShell>
    </Suspense>
  );
}
