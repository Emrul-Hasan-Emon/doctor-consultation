"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  GraduationCap,
  MapPin,
  HeartPulse,
  Hospital,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  Stethoscope,
  Tags,
  UserCog,
  Users,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/shared/ui/avatar";
import { api } from "@/apps/admin/lib/api";
import { cn } from "@/shared/lib/cn";
import { useDhakaDate } from "@/shared/lib/use-dhaka-now";
import type { AdminMe } from "@/apps/admin/lib/types";

const NAV = [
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
    ],
  },
  {
    group: "People",
    items: [
      { label: "Doctors", href: "/admin/doctors", icon: Stethoscope },
      { label: "Doctor staff", href: "/admin/staff", icon: UserCog },
      { label: "Patients", href: "/admin/patients", icon: Users },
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
];

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === href : pathname.startsWith(href);

function Sidebar({
  pathname,
  me,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  me: AdminMe | undefined;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-linear-to-b from-ink-800 to-ink-900">
      <Link
        href="/admin"
        onClick={onNavigate}
        className="flex items-center gap-3 px-5 py-5"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-teal-300 to-emerald-500 text-ink-900 shadow-lg shadow-teal-500/20">
          <HeartPulse className="size-5" aria-hidden />
        </span>
        <span className="leading-tight">
          <span className="block text-[15px] font-bold tracking-tight text-white">
            Doctor Consultation
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300/80">
            Admin portal
          </span>
        </span>
      </Link>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV.map(({ group, items }) => (
          <div key={group} className="mt-5 first:mt-1">
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
              {group}
            </p>
            <div className="space-y-0.5">
              {items.map(({ label, href, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-3 rounded-md px-3 py-2 text-[13.5px] font-semibold transition-colors",
                      active
                        ? "bg-white/10 text-white before:absolute before:-left-3 before:inset-y-2 before:w-1 before:rounded-r-full before:bg-teal-300"
                        : "text-white/60 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <Icon
                      className={cn("size-[18px]", active && "text-teal-300")}
                      aria-hidden
                    />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
        <Avatar name={me?.name ?? "Admin"} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-bold text-white">
            {me?.name ?? "..."}
          </p>
          <p className="truncate text-xs text-white/50">{me?.mobile}</p>
        </div>
        <button
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
          className="cursor-pointer rounded-md p-2 text-white/50 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const today = useDhakaDate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => api<AdminMe>("auth/admin/me"),
  });

  async function logout() {
    await fetch("/admin/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  const current = NAV.flatMap((g) =>
    g.items.map((i) => ({ ...i, group: g.group })),
  ).find((i) => isActive(pathname, i.href));

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        <Sidebar pathname={pathname} me={me} onLogout={logout} />
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
          />
          <div className="relative h-full w-72 max-w-[85%] shadow-pop">
            <Sidebar
              pathname={pathname}
              me={me}
              onLogout={logout}
              onNavigate={() => setMenuOpen(false)}
            />
            <button
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-3 rounded-md p-2 text-white/60 hover:bg-white/10"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-zinc-200/80 bg-white/80 px-4 backdrop-blur-md md:px-8">
          <button
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="-ml-1 rounded-md p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {current?.group ?? "Admin"}
            </p>
            <p className="truncate text-sm font-bold text-zinc-900">
              {current?.label ?? "Admin"}
            </p>
          </div>
          {today && (
            <span className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[13px] font-semibold text-zinc-600 md:flex">
              <CalendarDays className="size-4 text-teal-600" aria-hidden />
              {today}
            </span>
          )}
          <Link
            href="/admin/appointments/new"
            aria-label="New booking"
            className="flex h-9 items-center gap-2 rounded-md bg-ink-800 px-3.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-ink-700"
          >
            <CalendarPlus className="size-4" aria-hidden />
            <span className="hidden sm:inline">New booking</span>
          </Link>
        </header>
        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
