"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { Card, CardBody } from "@/shared/ui/card";
import { Field } from "@/shared/ui/field";
import { Select } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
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
import { api, errorMessage } from "@/apps/patient/lib/api";
import { DocumentPicker } from "@/apps/patient/features/documents/document-picker";
import type { MedicalDocument } from "@/shared/documents/documents-panel";
import type {
  AvailabilityDay,
  PatientAppointmentDetail,
  PatientChamber,
} from "@/apps/patient/lib/types";
import { T, useT } from "@/shared/i18n/translate";

/** The API answers at most 31 days at a time. */
const MAX_DAYS = 30;

const shift = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const optionLabel = (c: PatientChamber) => {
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
  const t = useT();
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [chamberId, setChamberId] = useState<number | null>(null);
  const [visitKind, setVisitKind] = useState<VisitKind | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [turnId, setTurnId] = useState<number | null>(null);

  const chambers = useQuery({
    queryKey: ["chambers"],
    queryFn: () => api<PatientChamber[]>("patient/chamber"),
  });
  const chamber = chambers.data?.find((c) => c.id === chamberId);

  const availability = useQuery({
    queryKey: ["availability", chamberId],
    queryFn: () => {
      const from = todayDhaka();
      const days = Math.min(chamber!.advanceBookingDays, MAX_DAYS);
      return api<{ days: AvailabilityDay[] }>(
        "patient/appointment/availability",
        { query: { chamberId, from, to: shift(from, days) } },
      );
    },
    enabled: !!chamber,
  });
  const free = (item: AvailabilityDay["turns"][number]) =>
    listOf(item, visitKind).remaining > 0;
  const openDays = availability.data?.days.filter(
    (d) => d.isOpen && d.turns.some(free),
  );
  const day = openDays?.find((d) => d.date === date);
  const turn = day?.turns.find((x) => x.turnId === turnId && free(x));
  const quoteArgs = {
    api,
    portal: "patient" as const,
    chamberId: chamber?.id,
  };
  const quote = useVisitQuote({ ...quoteArgs, date: date ?? todayDhaka() });
  const price = visitKind && quote.data ? quoteOf(quote.data, visitKind) : null;

  const [docs, setDocs] = useState<MedicalDocument[]>([]);
  const book = useMutation({
    mutationFn: async () => {
      const appointment = await api<PatientAppointmentDetail>(
        "patient/appointment",
        { method: "POST", body: { chamberId, turnId, date, visitKind } },
      );
      // The booking stands even if sharing a document fails.
      if (docs.length > 0) {
        try {
          await api(`patient/document/appointment/${appointment.id}`, {
            method: "PUT",
            body: { documentIds: docs.map((d) => d.id) },
          });
        } catch (e) {
          toast.error(errorMessage(e));
        }
      }
      return appointment;
    },
    onSuccess: async (appointment) => {
      toast.success(t("Request sent. The clinic will confirm it."));
      await Promise.all(
        ["appointments", "availability", "fee-quote"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      );
      router.push(`/patient/appointments/${appointment.id}`);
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
      <PageHeader
        title="Book appointment"
        description="You get the first free serial of the turn you choose. The clinic confirms it."
        back={{ href: "/patient/appointments", label: "My appointments" }}
      />
      <Card>
        <CardBody className="space-y-6">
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
              <option value="">{t("Select chamber")}</option>
              {chambers.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {optionLabel(c)}
                </option>
              ))}
            </Select>
          </Field>
          {chambers.error && (
            <p role="alert" className="text-sm text-red-600">
              {errorMessage(chambers.error)}
            </p>
          )}

          {chamber && (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">
                <T>Visit type</T>
              </legend>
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
              <legend className="mb-2 text-sm font-semibold">
                <T>Date</T>
              </legend>
              {availability.isLoading && <Spinner />}
              {availability.error && (
                <p role="alert" className="text-sm text-red-600">
                  {errorMessage(availability.error)}
                </p>
              )}
              {openDays?.length === 0 && (
                <p className="text-sm text-zinc-500">
                  <T>No free place in the booking window of this chamber.</T>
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
                      <T>{weekdayName(d.weekday)}</T>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {visitKind && day && (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">
                <T>Turn</T>
              </legend>
              <div className="flex flex-wrap gap-2">
                {day.turns.map((turnItem) => (
                  <button
                    key={turnItem.turnId}
                    type="button"
                    disabled={!free(turnItem)}
                    aria-pressed={turnItem.turnId === turnId}
                    className={cn(
                      choice(turnItem.turnId === turnId),
                      "disabled:cursor-not-allowed disabled:opacity-50",
                    )}
                    onClick={() => setTurnId(turnItem.turnId)}
                  >
                    <span className="block font-semibold">
                      {t("{from} to {to}", {
                        from: formatTime(turnItem.startTime),
                        to: formatTime(turnItem.endTime),
                      })}
                    </span>
                    <span className="block text-xs text-zinc-500">
                      {t(
                        visitKind === "REPORT" && turnItem.report
                          ? "{left} of {total} report serials free"
                          : "{left} of {total} free",
                        {
                          left: listOf(turnItem, visitKind).remaining,
                          total: listOf(turnItem, visitKind).capacity,
                        },
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {visitKind && <DocumentPicker value={docs} onChange={setDocs} />}
          <FormError error={book.error} />
          {price && !price.allowed && (
            <p role="alert" className="text-sm text-amber-700">
              {price.reason}
            </p>
          )}
          <div className="flex items-center justify-end gap-4">
            {turn && price?.allowed && (
              <p className="text-sm text-zinc-600">
                <T>Fee</T>:{" "}
                <span className="font-semibold">
                  <T>{feeText(price)}</T>
                </span>
              </p>
            )}
            <Button
              disabled={!turn || !price?.allowed}
              loading={book.isPending}
              onClick={() => book.mutate()}
            >
              Request appointment
            </Button>
          </div>
        </CardBody>
      </Card>
    </>
  );
}
