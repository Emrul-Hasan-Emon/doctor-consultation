"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  CalendarPlus,
  Hospital,
  Stethoscope,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Person } from "@/shared/ui/avatar";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { cn } from "@/shared/lib/cn";
import { bilingual, formatDate, formatTime } from "@/shared/lib/format";
import { useDhakaDate, useGreeting } from "@/shared/lib/use-dhaka-now";
import type {
  AppointmentListItem,
  DashboardSummary,
} from "@/apps/admin/lib/types";

function Stat({
  label,
  value,
  href,
  icon: Icon,
  tint,
}: {
  label: string;
  value: number | undefined;
  href: string;
  icon: LucideIcon;
  tint: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-zinc-200/80 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex items-start justify-between">
        <span
          className={cn(
            "flex size-11 items-center justify-center rounded-lg",
            tint,
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
        <ArrowUpRight
          className="size-4 text-zinc-300 transition-colors group-hover:text-teal-600"
          aria-hidden
        />
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-zinc-900">
        {value?.toLocaleString("en-GB") ?? "–"}
      </p>
      <p className="mt-0.5 text-[13px] font-semibold text-zinc-500">{label}</p>
    </Link>
  );
}

/** Fixed order and colours, so a status never changes colour between days. */
const STATUSES = [
  { key: "completed", label: "Completed", color: "bg-[#059669]" },
  { key: "inProgress", label: "In progress", color: "bg-[#0d9488]" },
  { key: "onHold", label: "On hold", color: "bg-[#7c3aed]" },
  { key: "confirmed", label: "Confirmed", color: "bg-[#2563eb]" },
  { key: "pending", label: "Pending", color: "bg-[#d97706]" },
  { key: "noShow", label: "No show", color: "bg-[#71717a]" },
  { key: "cancelled", label: "Cancelled", color: "bg-[#dc2626]" },
] as const;

function TodayBreakdown({ today }: { today?: DashboardSummary["today"] }) {
  return (
    <>
      <p className="flex items-baseline gap-2">
        <span className="text-4xl font-bold tracking-tight text-zinc-900">
          {today?.total ?? "–"}
        </span>
        <span className="text-sm font-semibold text-zinc-500">
          {today?.total === 1 ? "appointment" : "appointments"}
        </span>
      </p>
      <div
        aria-hidden
        className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-zinc-100"
      >
        {STATUSES.map(({ key, color }) =>
          today && today[key] > 0 ? (
            <span
              key={key}
              className={color}
              style={{ flexGrow: today[key] }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-4 space-y-2.5">
        {STATUSES.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-2.5 text-sm">
            <span aria-hidden className={cn("size-2.5 rounded-sm", color)} />
            <span className="flex-1 font-medium text-zinc-600">{label}</span>
            <span className="font-bold tabular-nums text-zinc-900">
              {today?.[key] ?? "–"}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

const ACTIONS = [
  { label: "Book visit", href: "/admin/appointments/new", icon: CalendarPlus },
  { label: "Add patient", href: "/admin/patients/new", icon: UserPlus },
  { label: "Add doctor", href: "/admin/doctors/new", icon: Stethoscope },
  { label: "Daily schedule", href: "/admin/schedules", icon: CalendarDays },
];

const columns: Column<AppointmentListItem>[] = [
  {
    header: "Patient",
    cell: (a) => (
      <Link href={`/admin/appointments/${a.id}`}>
        <Person name={a.patient.name} sub={a.patient.mobile} />
      </Link>
    ),
  },
  { header: "Doctor", cell: (a) => bilingual(a.doctor.name, a.doctor.nameBN) },
  {
    header: "When",
    cell: (a) => (
      <span className="whitespace-nowrap">
        <span className="block font-semibold text-zinc-800">
          {formatDate(a.appointmentDate)}
        </span>
        <span className="block text-xs text-zinc-500">
          {formatTime(a.slotStartTime)}
        </span>
      </span>
    ),
  },
  { header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
];

export function DashboardView() {
  const router = useRouter();
  const greeting = useGreeting();
  const today = useDhakaDate();
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api<DashboardSummary>("admin/appointment/summary"),
  });

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-ink-700 via-ink-800 to-ink-900 p-6 text-white shadow-lift md:p-8">
        <div
          aria-hidden
          className="absolute -right-16 -top-24 size-72 rounded-full bg-teal-400/20 blur-3xl"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[13px] font-semibold text-teal-300">
              {today || "Dashboard"}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight md:text-3xl">
              {greeting}
            </h1>
            <p className="mt-2 text-sm text-white/65">
              Here is what is happening across the platform.
            </p>
          </div>
          <div className="flex gap-3">
            {[
              { label: "Today", value: data?.today.total },
              { label: "Next 7 days", value: data?.next7Days },
            ].map((s) => (
              <div
                key={s.label}
                className="min-w-32 rounded-lg border border-white/10 bg-white/5 px-5 py-3"
              >
                <p className="text-3xl font-bold tracking-tight">
                  {s.value ?? "–"}
                </p>
                <p className="text-xs font-semibold text-white/55">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat
          label="Active doctors"
          value={data?.doctors}
          href="/admin/doctors"
          icon={Stethoscope}
          tint="bg-teal-50 text-teal-700"
        />
        <Stat
          label="Active patients"
          value={data?.patients}
          href="/admin/patients"
          icon={Users}
          tint="bg-blue-50 text-blue-700"
        />
        <Stat
          label="Active hospitals"
          value={data?.hospitals}
          href="/admin/hospitals"
          icon={Hospital}
          tint="bg-violet-50 text-violet-700"
        />
        <Stat
          label="Active chambers"
          value={data?.activeChambers}
          href="/admin/chambers"
          icon={Building2}
          tint="bg-amber-50 text-amber-700"
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="overflow-hidden">
          <CardHeader
            title="Latest bookings"
            description="The ten most recently created appointments"
            actions={
              <Link
                href="/admin/appointments"
                className="text-[13px] font-bold text-teal-700 hover:underline"
              >
                View all
              </Link>
            }
          />
          <DataTable
            columns={columns}
            rows={data?.recent}
            rowKey={(a) => a.id}
            loading={isLoading}
            error={error ? errorMessage(error) : null}
            onRetry={() => refetch()}
            onRowClick={(a) => router.push(`/admin/appointments/${a.id}`)}
            empty={{ title: "No appointments yet" }}
          />
        </Card>

        <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-1">
          <Card>
            <CardHeader title="Today by status" />
            <CardBody>
              <TodayBreakdown today={data?.today} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Quick actions" />
            <CardBody className="grid grid-cols-2 gap-3">
              {ACTIONS.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-3 text-[13px] font-semibold text-zinc-700 transition-colors hover:border-teal-600/40 hover:bg-teal-50/60 hover:text-teal-800"
                >
                  <Icon className="size-5 text-teal-600" aria-hidden />
                  {label}
                </Link>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
