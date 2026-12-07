"use client";

import type { ReactNode } from "react";
import {
  Building2,
  CalendarDays,
  ClipboardList,
  History,
  LayoutDashboard,
  Pill,
  UserCog,
  UserRound,
  Users,
} from "lucide-react";
import { PortalShell, type NavGroup } from "@/shared/layout/portal-shell";
import { useProfile, useSession, useSummary } from "@/apps/doctor/lib/queries";

const nav = (waiting: number | undefined, isDoctor: boolean): NavGroup[] => [
  ...base(waiting),
  // Staff and the profile are the doctor's own, so they show once that is known.
  ...(isDoctor ? [ACCOUNT] : []),
];

const base = (waiting: number | undefined): NavGroup[] => [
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
      { label: "Activity", href: "/doctor/activity", icon: History },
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
];

const ACCOUNT: NavGroup = {
  group: "Account",
  items: [
    { label: "Staff", href: "/doctor/staff", icon: UserCog },
    { label: "Profile", href: "/doctor/profile", icon: UserRound },
  ],
};

export function DoctorShell({ children }: { children: ReactNode }) {
  const { data: profile } = useProfile();
  const { data: summary } = useSummary();
  const { data: session } = useSession();
  const isStaff = session?.type === "DOCTOR_STAFF";

  return (
    <PortalShell
      home="/doctor"
      title="Doctor portal"
      // The badge is the number of today's visits still to be seen.
      nav={nav(
        summary &&
          summary.today.confirmed +
            summary.today.inProgress +
            summary.today.onHold,
        session?.type === "DOCTOR",
      )}
      user={
        isStaff
          ? {
              name: session.name,
              detail: profile ? `Staff of ${profile.name}` : "Staff",
            }
          : {
              name: profile?.name ?? "Doctor",
              detail: profile?.specialities[0]?.name ?? profile?.mobile,
              imageUrl: profile?.profilePicUrl,
            }
      }
      logoutEndpoint="/doctor/api/auth/logout"
    >
      {children}
    </PortalShell>
  );
}
