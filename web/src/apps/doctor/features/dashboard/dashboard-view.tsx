"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CircleCheck,
  Clock,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Person } from "@/shared/ui/avatar";
import { PanelCard } from "@/shared/ui/panel-card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { EmptyState } from "@/shared/ui/empty-state";
import { StatusBadge } from "@/shared/ui/status-badge";
import { cn } from "@/shared/lib/cn";
import { formatDate, formatMoney, formatTime } from "@/shared/lib/format";
import { useDhakaDate, useGreeting } from "@/shared/lib/use-dhaka-now";
import { Place } from "@/apps/doctor/components/place";
import { errorMessage } from "@/apps/doctor/lib/api";
import { useProfile, useSession, useSummary } from "@/apps/doctor/lib/queries";
import type { DoctorAppointment } from "@/apps/doctor/lib/types";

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
      className="group relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-teal-500 to-teal-300 opacity-0 transition-opacity group-hover:opacity-100"
      />
      <span
        className={cn(
          "flex size-11 items-center justify-center rounded-xl",
          tint,
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="mt-4 text-3xl font-bold tracking-tight text-zinc-900">
        {value?.toLocaleString("en-GB") ?? "–"}
      </p>
      <p className="mt-0.5 text-[13px] font-semibold text-zinc-500">{label}</p>
    </Link>
  );
}

const columns: Column<DoctorAppointment>[] = [
  {
    header: "Time",
    cell: (a) => (
      <span className="whitespace-nowrap">
        <span className="block font-semibold text-zinc-800">
          {formatTime(a.slotStartTime)}
        </span>
        <span className="block text-xs text-zinc-500">
          {a.reportSerial ? "Report serial" : "Serial"} {a.slotNumber}
        </span>
      </span>
    ),
  },
  {
    header: "Patient",
    cell: (a) => (
      <Link href={`/doctor/appointments/${a.id}`}>
        <Person name={a.patient.name} sub={a.patient.mobile} />
      </Link>
    ),
  },
  { header: "Where", cell: (a) => <Place chamber={a.chamber} /> },
  { header: "Fee", cell: (a) => formatMoney(a.fee) },
  { header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
];

export function DashboardView() {
  const router = useRouter();
  const greeting = useGreeting();
  const today = useDhakaDate();
  const { data: profile } = useProfile();
  const { data: session } = useSession();
  const isStaff = session?.type === "DOCTOR_STAFF";
  const { data, error, isLoading, refetch } = useSummary();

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
              {session && `, ${session.name}`}
            </h1>
            <p className="mt-2 text-sm text-white/65">
              {isStaff && profile
                ? `Working for ${profile.name}`
                : profile?.specialities.map((s) => s.name).join(", ") ||
                  "Here is your day."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/doctor/appointments/new"
              className="flex min-w-32 items-center gap-2.5 rounded-lg border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/15"
            >
              <CalendarPlus className="size-5 text-teal-300" aria-hidden />
              Book appointment
            </Link>
            <Link
              href="/doctor/patients/new"
              className="flex min-w-32 items-center gap-2.5 rounded-lg border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/15"
            >
              <UserPlus className="size-5 text-teal-300" aria-hidden />
              Add patient
            </Link>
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
        {data && data.today.total > 0 && (
          <div className="relative mt-6">
            <div className="mb-1.5 flex justify-between text-xs font-semibold text-white/65">
              <span>Today&apos;s progress</span>
              <span>
                {data.today.completed} of {data.today.total} seen
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-linear-to-r from-teal-400 to-teal-200"
                style={{
                  width: `${Math.round((data.today.completed / data.today.total) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </section>

      {profile?.status === "PENDING" && (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
        >
          Your account is waiting for approval. Patients cannot book you until
          an administrator approves it.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat
          label="To be seen today"
          value={
            data &&
            data.today.confirmed + data.today.inProgress + data.today.onHold
          }
          href="/doctor/appointments"
          icon={Clock}
          tint="bg-blue-50 text-blue-700"
        />
        <Stat
          label="Completed visits"
          value={data?.completedTotal}
          href="/doctor/appointments"
          icon={CircleCheck}
          tint="bg-teal-50 text-teal-700"
        />
        <Stat
          label="Patients"
          value={data?.patients}
          href="/doctor/patients"
          icon={Users}
          tint="bg-violet-50 text-violet-700"
        />
        <Stat
          label="Active chambers"
          value={data?.chambers}
          href="/doctor/chambers"
          icon={Building2}
          tint="bg-amber-50 text-amber-700"
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <PanelCard
          icon={CalendarDays}
          title="Today's appointments"
          description="In the order of their time"
          bodyClassName="p-0"
        >
          <DataTable
            columns={columns}
            rows={data?.appointments}
            rowKey={(a) => a.id}
            loading={isLoading}
            error={error ? errorMessage(error) : null}
            onRetry={() => refetch()}
            empty={{ title: "No appointments today" }}
            onRowClick={(a) => router.push(`/doctor/appointments/${a.id}`)}
          />
        </PanelCard>

        <PanelCard icon={CalendarClock} title="Coming up" bodyClassName="p-0">
          {data && data.upcoming.length === 0 ? (
            <EmptyState title="Nothing booked ahead" />
          ) : (
            <ul className="divide-y divide-zinc-100">
              {data?.upcoming.map((a) => (
                <li key={a.id} className="px-5 py-3 hover:bg-teal-50/40">
                  <Link href={`/doctor/appointments/${a.id}`} className="block">
                    <Person
                      name={a.patient.name}
                      sub={`${formatDate(a.appointmentDate)}, ${formatTime(a.slotStartTime)}`}
                    />
                  </Link>
                  <div className="mt-1 text-xs text-zinc-600">
                    <Place chamber={a.chamber} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </PanelCard>
      </div>
    </div>
  );
}
