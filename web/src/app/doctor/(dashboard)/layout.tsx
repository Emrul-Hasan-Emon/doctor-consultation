import type { ReactNode } from "react";
import { DoctorShell } from "@/apps/doctor/components/doctor-shell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DoctorShell>{children}</DoctorShell>;
}
