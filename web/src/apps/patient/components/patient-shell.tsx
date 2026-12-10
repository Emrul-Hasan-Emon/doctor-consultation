"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarPlus,
  ClipboardList,
  Home,
  Receipt,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { PortalShell, type NavGroup } from "@/shared/layout/portal-shell";
import { Spinner } from "@/shared/ui/spinner";
import { useProfile, useSession } from "@/apps/patient/lib/queries";

const NAV: NavGroup[] = [
  {
    group: "Care",
    items: [
      { label: "Home", href: "/patient", icon: Home },
      {
        label: "My appointments",
        href: "/patient/appointments",
        icon: ClipboardList,
      },
      {
        label: "Book appointment",
        href: "/patient/appointments/new",
        icon: CalendarPlus,
      },
      { label: "Payments", href: "/patient/payments", icon: Receipt },
    ],
  },
  {
    group: "Account",
    items: [
      { label: "My doctor", href: "/patient/doctors", icon: Stethoscope },
      { label: "Profile", href: "/patient/profile", icon: UserRound },
    ],
  },
];

export function PatientShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const { data: profile } = useProfile();
  // A patient with several doctors must pick one before anything else.
  const mustChoose = !!session && session.doctorId === null;
  const onChoice = pathname === "/patient/doctors";

  useEffect(() => {
    if (mustChoose && !onChoice) router.replace("/patient/doctors");
  }, [mustChoose, onChoice, router]);

  return (
    <PortalShell
      home="/patient"
      title="Patient portal"
      nav={NAV}
      user={{
        name: profile?.name ?? session?.name ?? "Patient",
        detail: session?.mobile,
      }}
      logoutEndpoint="/patient/api/auth/logout"
    >
      {mustChoose && !onChoice ? <Spinner /> : children}
    </PortalShell>
  );
}
