"use client";

import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { Card, CardBody } from "@/shared/ui/card";
import { PageBanner } from "@/shared/ui/page-banner";
import { Field } from "@/shared/ui/field";
import { Select } from "@/shared/ui/input";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { AsyncSelect, type Option } from "@/shared/forms/async-select";
import { FormError } from "@/shared/forms/form-error";
import { feeText, listOf, quoteOf } from "@/shared/appointments/visit";
import { useVisitQuote, VisitPicker } from "@/shared/appointments/visit-picker";
import type { VisitKind } from "@/shared/chamber/fee-rules";
import { chamberLabel } from "@/shared/lib/chamber";
import { cn } from "@/shared/lib/cn";
import {
  bilingual,
  formatDate,
  formatMoney,
  formatTime,
  todayDhaka,
  weekdayName,
} from "@/shared/lib/format";
import type { Paginated } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import type {
  AvailabilityDay,
  ChamberOption,
  DoctorAppointmentDetail,
  DoctorPatient,
} from "@/apps/doctor/lib/types";

/** The API answers at most 31 days at a time. */
const MAX_DAYS = 30;

const toOption = (p: DoctorPatient): Option => ({
  id: p.id,
  label: p.name,
  sublabel: p.mobile,
});

const fetchPatients = async (search: string) =>
  (
    await api<Paginated<DoctorPatient>>("doctor/patient", {
      query: { search, limit: 20 },
    })
  ).items
    .filter((p) => p.isActive)
    .map(toOption);

const shift = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** Chambers can share a name, so the hospital is added when it says more. */
const optionLabel = (c: ChamberOption) => {
  const name = chamberLabel(c);
  const hospital = c.hospital && bilingual(c.hospital.name, c.hospital.nameBN);
  const where = hospital && hospital !== name ? `, ${hospital}` : "";
  return `${name}${where} (${formatMoney(c.fee)})`;
};

const choice = (selected: boolean) =>
  cn(
    "cursor-pointer rounded-lg border px-4 py-2.5 text-left text-sm transition-colors",
    selected
      ? "border-teal-600 bg-teal-50 text-teal-900"
      : "border-zinc-200 hover:border-teal-600/40",
  );

export function BookingView() {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const fromUrl = Number(useSearchParams().get("patientId")) || null;

  const [picked, setPatient] = useState<Option | null | undefined>(undefined);
  const [chamberId, setChamberId] = useState<number | null>(null);
  const [visitKind, setVisitKind] = useState<VisitKind | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [turnId, setTurnId] = useState<number | null>(null);

  // A patient named in the address is preselected until another is chosen.
  const preselected = useQuery({
    queryKey: ["patient", fromUrl],
    queryFn: () => api<DoctorPatient>(`doctor/patient/${fromUrl}`),
    enabled: !!fromUrl,
  });
  const patient =
    picked !== undefined
      ? picked
      : preselected.data
        ? toOption(preselected.data)
        : null;

  const chambers = useQuery({
    queryKey: ["chamber-options"],
    queryFn: () => api<ChamberOption[]>("doctor/chamber/options"),
  });
  const chamber = chambers.data?.find((c) => c.id === chamberId);

  const availability = useQuery({
    queryKey: ["availability", chamberId],
    queryFn: () => {
      const from = todayDhaka();
      const days = Math.min(chamber!.advanceBookingDays, MAX_DAYS);
      return api<{ days: AvailabilityDay[] }>(
        "doctor/appointment/availability",
        { query: { chamberId, from, to: shift(from, days) } },
      );
    },
    enabled: !!chamber,
  });
  const free = (t: AvailabilityDay["turns"][number]) =>
    listOf(t, visitKind).remaining > 0;
  const openDays = availability.data?.days.filter(
    (d) => d.isOpen && d.turns.some(free),
  );
  const day = openDays?.find((d) => d.date === date);
  const turn = day?.turns.find((t) => t.turnId === turnId && free(t));
  const quoteArgs = {
    api,
    portal: "doctor" as const,
    patientId: patient?.id,
    chamberId: chamber?.id,
  };
  const quote = useVisitQuote({ ...quoteArgs, date: date ?? todayDhaka() });
  const price = visitKind && quote.data ? quoteOf(quote.data, visitKind) : null;

  const book = useMutation({
    mutationFn: () =>
      api<DoctorAppointmentDetail>("doctor/appointment", {
        method: "POST",
        body: { patientId: patient!.id, chamberId, turnId, date, visitKind },
      }),
    onSuccess: async (appointment) => {
      toast.success("Appointment booked");
      await Promise.all(
        ["appointments", "summary", "availability", "fee-quote"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      );
      router.push(`/doctor/appointments/${appointment.id}`);
    },
    // Someone else may have taken the place: show what is left now.
    onError: () =>
      Promise.all(
        ["availability", "fee-quote"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  });

  return (
    <>
      <PageBanner
        icon={CalendarPlus}
        title="Book appointment"
        back={{ href: "/doctor/appointments", label: "Appointments" }}
        description="The first free serial of the turn is given."
      />
      <Card>
        <CardBody className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Patient" required>
              <AsyncSelect
                value={patient}
                onChange={setPatient}
                cacheKey="own-patients"
                fetchOptions={fetchPatients}
                placeholder="Select patient"
              />
            </Field>
            <Field label="Chamber" required>
              <Select
                value={chamberId ?? ""}
                onChange={(e) => {
                  setChamberId(Number(e.target.value) || null);
                  setVisitKind(null);
                  setDate(null);
                  setTurnId(null);
                }}
              >
                <option value="">Select chamber</option>
                {chambers.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {optionLabel(c)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <p className="text-[13px] text-zinc-500">
            Patient not on your list?{" "}
            <Link
              href="/doctor/patients/new"
              className="font-semibold text-teal-700 hover:underline"
            >
              Add them first
            </Link>
          </p>
          {chambers.error && (
            <p role="alert" className="text-sm text-red-600">
              {errorMessage(chambers.error)}
            </p>
          )}

          {chamber && (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Visit type</legend>
              <VisitPicker
                {...quoteArgs}
                date={date}
                value={visitKind}
                onChange={setVisitKind}
              />
            </fieldset>
          )}

          {chamber && visitKind && (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Date</legend>
              {availability.isLoading && <Spinner />}
              {availability.error && (
                <p role="alert" className="text-sm text-red-600">
                  {errorMessage(availability.error)}
                </p>
              )}
              {openDays?.length === 0 && (
                <p className="text-sm text-zinc-500">
                  No free place in the booking window of this chamber.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {openDays?.map((d) => (
                  <button
                    key={d.date}
                    type="button"
                    aria-pressed={d.date === date}
                    className={choice(d.date === date)}
                    onClick={() => {
                      setDate(d.date);
                      const open = d.turns.filter(free);
                      setTurnId(open.length === 1 ? open[0].turnId : null);
                    }}
                  >
                    <span className="block font-semibold">
                      {formatDate(d.date)}
                    </span>
                    <span className="block text-xs text-zinc-500">
                      {weekdayName(d.weekday)}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {visitKind && day && (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Turn</legend>
              <div className="flex flex-wrap gap-2">
                {day.turns.map((t) => (
                  <button
                    key={t.turnId}
                    type="button"
                    disabled={!free(t)}
                    aria-pressed={t.turnId === turnId}
                    className={cn(
                      choice(t.turnId === turnId),
                      "disabled:cursor-not-allowed disabled:opacity-50",
                    )}
                    onClick={() => setTurnId(t.turnId)}
                  >
                    <span className="block font-semibold">
                      {formatTime(t.startTime)} to {formatTime(t.endTime)}
                    </span>
                    <span className="block text-xs text-zinc-500">
                      {listOf(t, visitKind).remaining} of{" "}
                      {listOf(t, visitKind).capacity}{" "}
                      {visitKind === "REPORT" && t.report
                        ? "report serials free"
                        : "free"}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <FormError error={book.error} />
          {price && !price.allowed && (
            <p role="alert" className="text-sm text-amber-700">
              {price.reason}
            </p>
          )}
          <div className="flex items-center justify-end gap-4">
            {turn && price?.allowed && (
              <p className="text-sm text-zinc-600">
                Fee: <span className="font-semibold">{feeText(price)}</span>
              </p>
            )}
            <Button
              disabled={!patient || !turn || !price?.allowed}
              loading={book.isPending}
              onClick={() => book.mutate()}
            >
              Book appointment
            </Button>
          </div>
        </CardBody>
      </Card>
    </>
  );
}
