"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Check,
  CheckCircle2,
  Clock,
  FileText,
  ListOrdered,
  Pause,
  Play,
  Stethoscope,
  UserCheck,
  UserX,
  Video,
} from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Person } from "@/shared/ui/avatar";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { PageBanner } from "@/shared/ui/page-banner";
import { PanelCard } from "@/shared/ui/panel-card";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { formatTime, todayDhaka } from "@/shared/lib/format";
import type { Paginated } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { Place } from "@/apps/doctor/components/place";
import type { DoctorAppointment } from "@/apps/doctor/lib/types";

const minutes = (time: string) => {
  const [h, m] = time.split(":");
  return Number(h) * 60 + Number(m);
};

/** Minutes since midnight in Dhaka. */
const nowMinutes = () => {
  const [h, m] = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date())
    .split(":");
  return Number(h) * 60 + Number(m);
};

const clockOf = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(iso))
    .toUpperCase();

/** "25 min", "1 h 5 min". */
const span = (mins: number) =>
  mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`;

const bySlot = (a: DoctorAppointment, b: DoctorAppointment) =>
  a.slotStartTime.localeCompare(b.slotStartTime) || a.slotNumber - b.slotNumber;

/** Those who are here first, in the order they came; then the rest by slot. */
const byQueue = (a: DoctorAppointment, b: DoctorAppointment) => {
  if (a.arrivedAt && b.arrivedAt)
    return a.arrivedAt.localeCompare(b.arrivedAt) || bySlot(a, b);
  if (a.arrivedAt) return -1;
  if (b.arrivedAt) return 1;
  return bySlot(a, b);
};

const QUEUE_KEY = ["appointments", "queue"] as const;

/** Today's patients as a line: who is being seen, who is next, who is here. */
export function QueueView() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const today = todayDhaka();
  const [now, setNow] = useState(nowMinutes);
  useEffect(() => {
    const timer = setInterval(() => setNow(nowMinutes()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: [...QUEUE_KEY, today],
    queryFn: () =>
      api<Paginated<DoctorAppointment>>("doctor/appointment", {
        query: { date: today, order: "asc", limit: 100 },
      }),
    placeholderData: keepPreviousData,
    // Staff note arrivals on another screen: stay current.
    refetchInterval: 15_000,
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["appointments"] });
    queryClient.invalidateQueries({ queryKey: ["summary"] });
  };
  const status = useMutation({
    mutationFn: (v: { id: number; status: string }) =>
      api(`doctor/appointment/${v.id}/status`, {
        method: "PATCH",
        body: { status: v.status },
      }),
    onSuccess: refresh,
    onError: (e) => toast.error(errorMessage(e)),
  });
  const arrival = useMutation({
    mutationFn: (v: { id: number; arrived: boolean }) =>
      api(`doctor/appointment/${v.id}/arrival`, {
        method: "POST",
        body: { arrived: v.arrived },
      }),
    onSuccess: refresh,
    onError: (e) => toast.error(errorMessage(e)),
  });
  const busy = status.isPending || arrival.isPending;

  const rows = data?.items ?? [];
  const seeing = rows.filter((a) => a.status === "IN_PROGRESS");
  const held = rows.filter((a) => a.status === "ON_HOLD");
  const waiting = rows
    .filter((a) => a.status === "PENDING" || a.status === "CONFIRMED")
    .sort(byQueue);
  const seen = rows.filter((a) => a.status === "COMPLETED").length;
  const gone = rows.filter(
    (a) => a.status === "NO_SHOW" || a.status === "CANCELLED",
  ).length;
  const here = waiting.filter((a) => a.arrivedAt).length;
  const next = waiting[0];
  const behind = next ? Math.max(0, now - minutes(next.slotStartTime)) : 0;

  const start = (a: DoctorAppointment) =>
    status.mutate({ id: a.id, status: "IN_PROGRESS" });

  return (
    <>
      <PageBanner
        icon={ListOrdered}
        title="Today's queue"
        description="Who you are seeing, who is next, and who has arrived."
        stats={[
          { icon: Clock, label: "Waiting", value: data && waiting.length },
          { icon: UserCheck, label: "Arrived", value: data && here },
          { icon: CheckCircle2, label: "Seen today", value: data && seen },
          { icon: UserX, label: "Left or missed", value: data && gone },
        ]}
      />

      {error && !data ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Spinner />
      ) : !rows.length ? (
        <EmptyState title="No appointments today" />
      ) : (
        <div className="space-y-6">
          {behind >= 10 && !seeing.length && (
            <p
              role="status"
              className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
            >
              {next && `${next.patient.name}'s slot began ${span(behind)} ago.`}{" "}
              The queue is running behind.
            </p>
          )}

          <PanelCard
            icon={Stethoscope}
            title="Now seeing"
            description={
              seeing.length ? undefined : "No one is with you at the moment."
            }
            bodyClassName="p-0"
          >
            {seeing.length ? (
              <ul className="divide-y divide-zinc-100">
                {seeing.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 bg-teal-50/40 px-6 py-4"
                  >
                    <Link href={`/doctor/appointments/${a.id}`}>
                      <Person
                        name={a.patient.name}
                        sub={`Serial ${a.slotNumber}, ${formatTime(a.slotStartTime)}`}
                      />
                    </Link>
                    <div className="flex flex-wrap items-center gap-2">
                      <Place chamber={a.chamber} />
                      <Link href={`/doctor/appointments/${a.id}/prescribe`}>
                        <Button variant="secondary">
                          <FileText className="size-4" aria-hidden />
                          Prescription
                        </Button>
                      </Link>
                      {a.chamber.chamberType === "ONLINE" && (
                        <Link href={`/doctor/appointments/${a.id}`}>
                          <Button variant="secondary">
                            <Video className="size-4" aria-hidden />
                            Call
                          </Button>
                        </Link>
                      )}
                      <Button
                        variant="secondary"
                        disabled={busy}
                        onClick={() =>
                          status.mutate({ id: a.id, status: "ON_HOLD" })
                        }
                      >
                        <Pause className="size-4" aria-hidden />
                        Hold
                      </Button>
                      <Button
                        disabled={busy}
                        onClick={() =>
                          status.mutate({ id: a.id, status: "COMPLETED" })
                        }
                      >
                        <Check className="size-4" aria-hidden />
                        Complete
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : next ? (
              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                <p className="text-sm text-zinc-600">
                  Next is{" "}
                  <span className="font-semibold text-zinc-900">
                    {next.patient.name}
                  </span>
                  {next.arrivedAt ? ", who is here." : "."}
                </p>
                <Button disabled={busy} onClick={() => start(next)}>
                  <Play className="size-4" aria-hidden />
                  Start next patient
                </Button>
              </div>
            ) : null}
          </PanelCard>

          <PanelCard
            icon={ListOrdered}
            title="Waiting"
            description="Patients who have arrived come first, in the order they came."
            bodyClassName="p-0"
          >
            {waiting.length === 0 ? (
              <EmptyState title="No one is waiting" />
            ) : (
              <ul className="divide-y divide-zinc-100">
                {waiting.map((a, i) => {
                  const late =
                    !a.arrivedAt && now - minutes(a.slotStartTime) >= 10;
                  return (
                    <li
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-sm font-bold text-zinc-600">
                          {i + 1}
                        </span>
                        <Link href={`/doctor/appointments/${a.id}`}>
                          <Person
                            name={a.patient.name}
                            sub={`${a.reportSerial ? "Report serial" : "Serial"} ${a.slotNumber}, ${formatTime(a.slotStartTime)}`}
                          />
                        </Link>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Place chamber={a.chamber} />
                        {a.status === "PENDING" && (
                          <Badge tone="amber">Not confirmed</Badge>
                        )}
                        {a.arrivedAt ? (
                          <Badge tone="green">
                            Arrived {clockOf(a.arrivedAt)}
                          </Badge>
                        ) : late ? (
                          <Badge tone="amber">
                            Slot began {span(now - minutes(a.slotStartTime))}{" "}
                            ago
                          </Badge>
                        ) : null}
                        <Button
                          variant="secondary"
                          disabled={busy}
                          onClick={() =>
                            arrival.mutate({ id: a.id, arrived: !a.arrivedAt })
                          }
                        >
                          <UserCheck className="size-4" aria-hidden />
                          {a.arrivedAt ? "Not here" : "Arrived"}
                        </Button>
                        <Button disabled={busy} onClick={() => start(a)}>
                          <Play className="size-4" aria-hidden />
                          Start
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={busy}
                          onClick={() =>
                            status.mutate({ id: a.id, status: "NO_SHOW" })
                          }
                        >
                          No show
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </PanelCard>

          {held.length > 0 && (
            <PanelCard
              icon={Pause}
              title="On hold"
              description="Started, then paused. Resume when they are ready."
              bodyClassName="p-0"
            >
              <ul className="divide-y divide-zinc-100">
                {held.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
                  >
                    <Link href={`/doctor/appointments/${a.id}`}>
                      <Person
                        name={a.patient.name}
                        sub={`Serial ${a.slotNumber}, ${formatTime(a.slotStartTime)}`}
                      />
                    </Link>
                    <Button disabled={busy} onClick={() => start(a)}>
                      <Play className="size-4" aria-hidden />
                      Resume
                    </Button>
                  </li>
                ))}
              </ul>
            </PanelCard>
          )}
        </div>
      )}
    </>
  );
}
