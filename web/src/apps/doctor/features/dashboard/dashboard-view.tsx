"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CircleCheck,
  CircleX,
  Clock,
  Copy,
  Hourglass,
  KeyRound,
  PauseCircle,
  PlayCircle,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Person } from "@/shared/ui/avatar";
import { PanelCard } from "@/shared/ui/panel-card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Tabs } from "@/shared/ui/tabs";
import { StatusBadge } from "@/shared/ui/status-badge";
import { useToast } from "@/shared/ui/toast";
import { cn } from "@/shared/lib/cn";
import {
  formatDate,
  formatMoney,
  formatTime,
  todayDhaka,
} from "@/shared/lib/format";
import type { Paginated } from "@/shared/lib/types";
import { useDhakaDate, useGreeting } from "@/shared/lib/use-dhaka-now";
import { Place } from "@/apps/doctor/components/place";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { useProfile, useSession, useSummary } from "@/apps/doctor/lib/queries";
import type { DoctorAppointment } from "@/apps/doctor/lib/types";

function Stat({
  label,
  value,
  href,
  icon: Icon,
  tint,
  hint,
}: {
  label: string;
  value: number | undefined;
  href?: string;
  icon: LucideIcon;
  tint: string;
  /** What the number means, in a sentence. */
  hint: string;
}) {
  const body = (
    <>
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
      <p className="mt-0.5 text-[13px] font-semibold text-zinc-700">{label}</p>
      <p className="mt-1 text-xs leading-snug text-zinc-500">{hint}</p>
    </>
  );
  const frame =
    "group relative block overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-card";
  return href ? (
    <Link
      href={href}
      className={cn(
        frame,
        "transition-all hover:-translate-y-0.5 hover:shadow-lift",
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={frame}>{body}</div>
  );
}

/** The doctor's key patients enter to ask to join them. */
function CodeCard({ code }: { code: string | null | undefined }) {
  const toast = useToast();
  return (
    <div className="relative overflow-hidden rounded-2xl border border-teal-200 bg-linear-to-br from-teal-50 to-white p-5 shadow-card">
      <span className="flex size-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
        <KeyRound className="size-5" aria-hidden />
      </span>
      <div className="mt-4 flex items-center gap-2">
        <p className="font-mono text-3xl font-bold tracking-[0.2em] text-zinc-900">
          {code ?? "------"}
        </p>
        <button
          type="button"
          aria-label="Copy the code"
          disabled={!code}
          className="cursor-pointer rounded-md p-1.5 text-zinc-500 hover:bg-teal-100 hover:text-teal-800 disabled:cursor-default disabled:opacity-40"
          onClick={async () => {
            if (!code) return;
            await navigator.clipboard.writeText(code);
            toast.success("Code copied");
          }}
        >
          <Copy className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mt-0.5 text-[13px] font-semibold text-zinc-700">
        Your unique code
      </p>
      <p className="mt-1 text-xs leading-snug text-zinc-500">
        Give it to a patient. They enter it in the app to ask to join you, and
        you accept them from Join requests.
      </p>
    </div>
  );
}

const STATUS_TILES = [
  {
    key: "pending",
    status: "PENDING",
    label: "Pending",
    hint: "Booked by a patient and waiting for you or your staff to confirm.",
    icon: Hourglass,
    tint: "bg-amber-50 text-amber-700",
  },
  {
    key: "confirmed",
    status: "CONFIRMED",
    label: "Confirmed",
    hint: "Accepted and on the calendar, not started yet.",
    icon: UserCheck,
    tint: "bg-blue-50 text-blue-700",
  },
  {
    key: "inProgress",
    status: "IN_PROGRESS",
    label: "In progress",
    hint: "The patient is with you right now.",
    icon: PlayCircle,
    tint: "bg-teal-50 text-teal-700",
  },
  {
    key: "onHold",
    status: "ON_HOLD",
    label: "On hold",
    hint: "Started, then paused, for example while waiting for a report.",
    icon: PauseCircle,
    tint: "bg-violet-50 text-violet-700",
  },
  {
    key: "completed",
    status: "COMPLETED",
    label: "Completed",
    hint: "The consultation is finished.",
    icon: CircleCheck,
    tint: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "cancelled",
    status: "CANCELLED",
    label: "Cancelled",
    hint: "Called off by the patient, your staff or you.",
    icon: CircleX,
    tint: "bg-red-50 text-red-700",
  },
  {
    key: "noShow",
    status: "NO_SHOW",
    label: "No show",
    hint: "The patient never came for a confirmed booking.",
    icon: UserX,
    tint: "bg-zinc-100 text-zinc-700",
  },
] as const;

/** One status as a compact row for the vertical list. */
function StatusRow({
  tile,
  value,
}: {
  tile: (typeof STATUS_TILES)[number];
  value: number | undefined;
}) {
  const Icon = tile.icon;
  return (
    <li>
      <Link
        href={`/doctor/appointments?status=${tile.status}`}
        className="flex items-center gap-3 px-5 py-3 hover:bg-teal-50/40"
      >
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            tile.tint,
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold text-zinc-800">
            {tile.label}
          </span>
          <span className="block text-xs leading-snug text-zinc-500">
            {tile.hint}
          </span>
        </span>
        <span className="text-xl font-bold text-zinc-900">
          {value?.toLocaleString("en-GB") ?? "–"}
        </span>
      </Link>
    </li>
  );
}

const columns = (withDate: boolean): Column<DoctorAppointment>[] => [
  {
    header: withDate ? "When" : "Time",
    cell: (a) => (
      <span className="whitespace-nowrap">
        {withDate && (
          <span className="block text-xs font-semibold text-zinc-500">
            {formatDate(a.appointmentDate)}
          </span>
        )}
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

/** The day after a YYYY-MM-DD date. */
function nextDay(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function DashboardView() {
  const router = useRouter();
  const greeting = useGreeting();
  const today = useDhakaDate();
  const { data: profile } = useProfile();
  const { data: session } = useSession();
  const isStaff = session?.type === "DOCTOR_STAFF";
  const { data, error, isLoading, refetch } = useSummary();
  const [tab, setTab] = useState<"remaining" | "today">("remaining");
  const tomorrow = nextDay(todayDhaka());
  const remaining = useQuery({
    queryKey: ["appointments", "remaining", tomorrow],
    queryFn: () =>
      api<Paginated<DoctorAppointment>>("doctor/appointment", {
        query: { from: tomorrow, order: "asc", limit: 10 },
      }),
    placeholderData: keepPreviousData,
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CodeCard code={profile?.accessKey} />
        <Stat
          label="Patients"
          value={data?.patients}
          href="/doctor/patients"
          icon={Users}
          tint="bg-violet-50 text-violet-700"
          hint="People who have joined you and can book your time."
        />
        <Stat
          label="Chambers"
          value={data?.chambers}
          href="/doctor/chambers"
          icon={Building2}
          tint="bg-amber-50 text-amber-700"
          hint="Active places you see patients, online consultation included."
        />
        <Stat
          label="Staff"
          value={data?.staff}
          href="/doctor/staff"
          icon={UserCheck}
          tint="bg-blue-50 text-blue-700"
          hint="Active people who manage your bookings on your behalf."
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <Tabs
            items={[
              { key: "remaining", label: "Remaining bookings" },
              { key: "today", label: "Today", count: data?.today.total },
            ]}
            active={tab}
            onChange={(k) => setTab(k as "remaining" | "today")}
          />
          {tab === "remaining" ? (
            <PanelCard
              icon={CalendarClock}
              title="Remaining bookings"
              description={
                remaining.data && remaining.data.meta.total > 10
                  ? `The next 10 of ${remaining.data.meta.total}, after today`
                  : "Booked for the days after today, soonest first"
              }
              bodyClassName="p-0"
            >
              <DataTable
                columns={columns(true)}
                rows={remaining.data?.items}
                rowKey={(a) => a.id}
                loading={remaining.isLoading}
                error={remaining.error ? errorMessage(remaining.error) : null}
                onRetry={() => remaining.refetch()}
                empty={{ title: "Nothing booked ahead" }}
                onRowClick={(a) => router.push(`/doctor/appointments/${a.id}`)}
              />
              {remaining.data && remaining.data.meta.total > 10 && (
                <Link
                  href="/doctor/appointments?tab=upcoming"
                  className="block border-t border-zinc-100 px-5 py-3 text-center text-[13px] font-semibold text-teal-700 hover:bg-teal-50/40"
                >
                  View all {remaining.data.meta.total}
                </Link>
              )}
            </PanelCard>
          ) : (
            <PanelCard
              icon={CalendarDays}
              title="Today's appointments"
              description="In the order of their time"
              bodyClassName="p-0"
            >
              <DataTable
                columns={columns(false)}
                rows={data?.appointments}
                rowKey={(a) => a.id}
                loading={isLoading}
                error={error ? errorMessage(error) : null}
                onRetry={() => refetch()}
                empty={{ title: "No appointments today" }}
                onRowClick={(a) => router.push(`/doctor/appointments/${a.id}`)}
              />
            </PanelCard>
          )}
        </div>

        <PanelCard
          icon={Clock}
          title="Consultations by status"
          description="All bookings so far. Select one to see them."
          bodyClassName="p-0"
        >
          <ul className="divide-y divide-zinc-100">
            {STATUS_TILES.map((t) => (
              <StatusRow key={t.key} tile={t} value={data?.allTime[t.key]} />
            ))}
          </ul>
        </PanelCard>
      </div>
    </div>
  );
}
