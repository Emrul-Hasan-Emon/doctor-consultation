"use client";

import type { ReactNode } from "react";
import {
  Building2,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Pill,
  UserCog,
  UserRound,
  Users,
} from "lucide-react";
import { PortalShell, type NavGroup } from "@/shared/layout/portal-shell";
import { useProfile, useSummary } from "@/apps/doctor/lib/queries";

const nav = (waiting: number | undefined): NavGroup[] => [
  {
    group: "Overview",
    items: [
      { label: "Dashboard", href: "/doctor", icon: LayoutDashboard },
      {
        label: "Appointments",
        href: "/doctor/appointments",
        icon: ClipboardList,
        badge: waiting,
      },
      { label: "Schedule", href: "/doctor/schedule", icon: CalendarDays },
    ],
  },
  {
    group: "Practice",
    items: [
      { label: "Patients", href: "/doctor/patients", icon: Users },
      { label: "Chambers", href: "/doctor/chambers", icon: Building2 },
      { label: "Medicines", href: "/doctor/medicines", icon: Pill },
    ],
  },
  {
    group: "Account",
    items: [
      { label: "Staff", href: "/doctor/staff", icon: UserCog },
      { label: "Profile", href: "/doctor/profile", icon: UserRound },
    ],
  },
];

export function DoctorShell({ children }: { children: ReactNode }) {
  const { data: profile } = useProfile();
  const { data: summary } = useSummary();

  return (
    <PortalShell
      home="/doctor"
      title="Doctor portal"
      // The badge is the number of today's visits still to be seen.
      nav={nav(summary?.today.scheduled)}
      user={{
        name: profile?.name ?? "Doctor",
        detail: profile?.specialities[0]?.name ?? profile?.mobile,
        imageUrl: profile?.profilePicUrl,
      }}
      logoutEndpoint="/doctor/api/auth/logout"
    >
      {children}
    </PortalShell>
  );
}
