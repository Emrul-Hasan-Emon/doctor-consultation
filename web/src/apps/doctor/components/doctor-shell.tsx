"use client";

import type { ReactNode } from "react";
import {
  Building2,
  CalendarDays,
  ClipboardList,
  History,
  LayoutDashboard,
  ListOrdered,
  Receipt,
  Pill,
  UserCog,
  UserPlus,
  UserRound,
  Users,
} from "lucide-react";
import { PortalShell, type NavGroup } from "@/shared/layout/portal-shell";
import { api } from "@/apps/doctor/lib/api";
import { usePendingCount } from "@/shared/patients/join-requests";
import { useProfile, useSession, useSummary } from "@/apps/doctor/lib/queries";

const nav = (
  waiting: number | undefined,
  requests: number | undefined,
  isDoctor: boolean,
): NavGroup[] => [
  ...base(waiting, requests),
  // Staff and the profile are the doctor's own, so they show once that is known.
  ...(isDoctor ? [ACCOUNT] : []),
];

const base = (
  waiting: number | undefined,
  requests: number | undefined,
): NavGroup[] => [
  {
    group: "Overview",
    items: [
      { label: "Dashboard", href: "/doctor", icon: LayoutDashboard },
      { label: "Today's queue", href: "/doctor/queue", icon: ListOrdered },
      {
        label: "Appointments",
        href: "/doctor/appointments",
        icon: ClipboardList,
        badge: waiting,
      },
      { label: "Payments", href: "/doctor/payments", icon: Receipt },
      { label: "Schedule", href: "/doctor/schedule", icon: CalendarDays },
      { label: "Activity", href: "/doctor/activity", icon: History },
    ],
  },
  {
    group: "Practice",
    items: [
      { label: "Patients", href: "/doctor/patients", icon: Users },
      {
        label: "Join requests",
        href: "/doctor/patient-requests",
        icon: UserPlus,
        badge: requests,
      },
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
  const requests = usePendingCount(api, "doctor/patient-request");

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
        requests,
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
