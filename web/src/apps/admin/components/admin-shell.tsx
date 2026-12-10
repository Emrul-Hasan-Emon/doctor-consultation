"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Building2,
  CalendarDays,
  CalendarPlus,
  CalendarX,
  ClipboardList,
  Settings,
  ShieldCheck,
  History,
  GraduationCap,
  CreditCard,
  Receipt,
  Hospital,
  LayoutDashboard,
  MapPin,
  Pill,
  Stethoscope,
  Tags,
  UserCog,
  UserPlus,
  Video,
  Users,
} from "lucide-react";
import { PortalShell, type NavGroup } from "@/shared/layout/portal-shell";
import { usePendingCount } from "@/shared/patients/join-requests";
import { api } from "@/apps/admin/lib/api";
import type { AdminMe, AdminSettings } from "@/apps/admin/lib/types";

const nav = (
  waiting: number | undefined,
  isSuperAdmin: boolean,
): NavGroup[] => [
  {
    group: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      {
        label: "Appointments",
        href: "/admin/appointments",
        icon: ClipboardList,
      },
      { label: "Schedules", href: "/admin/schedules", icon: CalendarDays },
      { label: "Calls", href: "/admin/calls", icon: Video },
      { label: "Reports", href: "/admin/reports", icon: BarChart3 },
      { label: "Cancel a day", href: "/admin/bulk", icon: CalendarX },
      { label: "Activity", href: "/admin/activity", icon: History },
    ],
  },
  {
    group: "People",
    items: [
      { label: "Doctors", href: "/admin/doctors", icon: Stethoscope },
      { label: "Doctor staff", href: "/admin/staff", icon: UserCog },
      { label: "Patients", href: "/admin/patients", icon: Users },
      {
        label: "Join requests",
        href: "/admin/patient-requests",
        icon: UserPlus,
        badge: waiting,
      },
    ],
  },
  {
    group: "Practice",
    items: [
      { label: "Chambers", href: "/admin/chambers", icon: Building2 },
      { label: "Hospitals", href: "/admin/hospitals", icon: Hospital },
      { label: "Specialities", href: "/admin/specialities", icon: Tags },
      { label: "Degrees", href: "/admin/degrees", icon: GraduationCap },
      { label: "Locations", href: "/admin/locations", icon: MapPin },
      { label: "Medicines", href: "/admin/medicines", icon: Pill },
    ],
  },
  {
    group: "Payments",
    items: [
      {
        label: "Payment gateways",
        href: "/admin/payment-gateways",
        icon: CreditCard,
      },
      { label: "Payment list", href: "/admin/payments", icon: Receipt },
    ],
  },
  ...(isSuperAdmin
    ? [
        {
          group: "System",
          items: [
            { label: "Admin team", href: "/admin/admins", icon: ShieldCheck },
            { label: "Settings", href: "/admin/settings", icon: Settings },
          ],
        },
      ]
    : []),
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => api<AdminMe>("auth/admin/me"),
  });

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api<AdminSettings>("admin/settings"),
    staleTime: 5 * 60_000,
  });

  const waiting = usePendingCount(api, "admin/patient-request");

  return (
    <PortalShell
      home="/admin"
      title="Admin portal"
      brand={settings?.clinicName}
      nav={nav(waiting, me?.role === "SUPER_ADMIN")}
      user={{
        name: me?.name ?? "Admin",
        detail: me?.mobile,
        href: "/admin/profile",
      }}
      logoutEndpoint="/admin/api/auth/logout"
      action={
        <Link
          href="/admin/appointments/new"
          aria-label="New booking"
          className="flex h-9 items-center gap-2 rounded-md bg-ink-800 px-3.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-ink-700"
        >
          <CalendarPlus className="size-4" aria-hidden />
          <span className="hidden sm:inline">New booking</span>
        </Link>
      }
    >
      {children}
    </PortalShell>
  );
}
