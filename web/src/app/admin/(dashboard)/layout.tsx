import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/apps/admin/components/admin-shell";
import { Spinner } from "@/shared/ui/spinner";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Spinner />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
