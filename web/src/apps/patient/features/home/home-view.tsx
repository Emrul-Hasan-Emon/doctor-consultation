"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarPlus } from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { StatusBadge } from "@/shared/ui/status-badge";
import {
  bilingual,
  formatDate,
  formatTime,
  todayDhaka,
} from "@/shared/lib/format";
import type { Paginated } from "@/shared/lib/types";
import { Place } from "@/apps/patient/components/place";
import { Serial } from "@/apps/patient/components/serial";
import { api } from "@/apps/patient/lib/api";
import {
  useCurrentDoctor,
  useProfile,
  useSession,
} from "@/apps/patient/lib/queries";
import type { PatientAppointment } from "@/apps/patient/lib/types";
import { T, useT } from "@/shared/i18n/translate";
import { JoinCard } from "@/apps/patient/features/doctors/join-card";

export function HomeView() {
  const t = useT();
  const { data: profile } = useProfile();
  const { data: session } = useSession();
  const { data: doctor } = useCurrentDoctor(!!session?.doctorId);
  const upcoming = useQuery({
    queryKey: ["appointments", "home"],
    queryFn: () =>
      api<Paginated<PatientAppointment>>("patient/appointment", {
        query: { from: todayDhaka(), limit: 5 },
      }),
  });
  const rows = upcoming.data?.items.filter((a) => a.status !== "CANCELLED");

  return (
    <>
      <PageHeader
        title={profile ? `${t("Hello")}, ${profile.name}` : t("Hello")}
        description="Your doctor and your next visits."
        actions={
          <Link href="/patient/appointments/new">
            <Button>
              <CalendarPlus className="size-4" aria-hidden />
              Book appointment
            </Button>
          </Link>
        }
      />
      <JoinCard />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader
            title="Your doctor"
            actions={
              <Link
                href="/patient/doctors"
                className="text-[13px] font-semibold text-teal-700 hover:underline"
              >
                <T>Change</T>
              </Link>
            }
          />
          <CardBody>
            {doctor ? (
              <div className="flex gap-4">
                <Avatar
                  name={doctor.name}
                  src={doctor.profilePicUrl}
                  className="size-14 text-base"
                />
                <div>
                  <p className="font-bold text-zinc-900">
                    {bilingual(doctor.name, doctor.nameBN)}
                  </p>
                  <p className="text-sm text-zinc-500">
                    {doctor.specialities.map((s) => s.name).join(", ")}
                  </p>
                  <p className="text-[13px] text-zinc-500">
                    {doctor.degrees.map((d) => d.name).join(", ")}
                  </p>
                </div>
              </div>
            ) : (
              <Spinner />
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader
            title="Next appointments"
            actions={
              <Link
                href="/patient/appointments"
                className="text-[13px] font-semibold text-teal-700 hover:underline"
              >
                <T>All</T>
              </Link>
            }
          />
          {upcoming.isLoading && <Spinner />}
          {rows?.length === 0 && (
            <EmptyState
              title="Nothing booked"
              description="Book a visit with your doctor."
            />
          )}
          <ul className="divide-y divide-zinc-100">
            {rows?.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/patient/appointments/${a.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 hover:bg-zinc-50"
                >
                  <span>
                    <span className="block font-semibold text-zinc-800">
                      {formatDate(a.appointmentDate)},{" "}
                      {formatTime(a.slotStartTime)}
                    </span>
                    <span className="block text-xs text-zinc-500">
                      <Place chamber={a.chamber} /> · <Serial a={a} />
                    </span>
                  </span>
                  <StatusBadge status={a.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
