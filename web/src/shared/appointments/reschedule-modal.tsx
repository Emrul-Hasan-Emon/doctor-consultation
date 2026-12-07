"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listOf,
  serialText,
  type TurnCounts,
} from "@/shared/appointments/visit";
import type { VisitKind } from "@/shared/chamber/fee-rules";
import { FormError } from "@/shared/forms/form-error";
import { errorMessage, type Api } from "@/shared/lib/api";
import { cn } from "@/shared/lib/cn";
import {
  formatDate,
  formatMoney,
  formatTime,
  todayDhaka,
  weekdayName,
} from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Select, Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { Spinner } from "@/shared/ui/spinner";

/** The API answers at most 31 days at a time. */
const DAYS_SHOWN = 30;

export interface RescheduleChamber {
  id: number;
  label: string;
}

/** The appointment being moved, as either portal's detail route returns it. */
export interface MovableAppointment {
  id: number;
  appointmentDate: string;
  slotNumber: number;
  reportSerial: boolean;
  visitKind: VisitKind;
  slotStartTime: string;
  fee: number;
  chamber: { id: number };
  chamberTurn: { id: number };
}

interface Day {
  date: string;
  weekday: number;
  isOpen: boolean;
  turns: (TurnCounts & {
    turnId: number;
    startTime: string;
    endTime: string;
  })[];
}

interface Slot {
  slotNumber: number;
  startTime: string;
  status: "FREE" | "BOOKED" | "PAST";
}

const shift = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const choice = (selected: boolean) =>
  cn(
    "cursor-pointer rounded-lg border px-3 py-2 text-left text-sm transition-colors",
    selected
      ? "border-teal-600 bg-teal-50 text-teal-900"
      : "border-zinc-200 hover:border-teal-600/40",
  );

interface Props {
  /** The portal's own API client. */
  api: Api;
  portal: "admin" | "doctor";
  /** Only the admin names the doctor; the doctor portal's token does. */
  doctorId?: number;
  appointment: MovableAppointment;
  /** The doctor's chambers this appointment may move to. */
  loadChambers: () => Promise<RescheduleChamber[]>;
  onClose: () => void;
  onMoved: () => unknown;
}

/** Moves a scheduled appointment to another date, turn or serial. */
export function RescheduleModal({
  api,
  portal,
  doctorId,
  appointment,
  loadChambers,
  onClose,
  onMoved,
}: Props) {
  const queryClient = useQueryClient();
  const [chamberId, setChamberId] = useState(appointment.chamber.id);
  const [date, setDate] = useState<string | null>(null);
  const [turnId, setTurnId] = useState<number | null>(null);
  const [picked, setSlot] = useState<number | null>(null);
  const [reason, setReason] = useState("");

  const chambers = useQuery({
    queryKey: ["reschedule-chambers", portal, doctorId],
    queryFn: loadChambers,
  });
  const chamber = chambers.data?.find((c) => c.id === chamberId);
  const { visitKind } = appointment;
  const free = (t: Day["turns"][number]) => listOf(t, visitKind).remaining > 0;

  const availability = useQuery({
    queryKey: ["availability", "reschedule", portal, doctorId, chamberId],
    queryFn: () => {
      const from = todayDhaka();
      return api<{ days: Day[] }>(`${portal}/appointment/availability`, {
        query: { doctorId, chamberId, from, to: shift(from, DAYS_SHOWN) },
      });
    },
    enabled: !!chamber,
  });
  const openDays = availability.data?.days.filter(
    (d) => d.isOpen && d.turns.some(free),
  );
  const day = openDays?.find((d) => d.date === date);
  const turn = day?.turns.find((t) => t.turnId === turnId && free(t));

  const slots = useQuery({
    queryKey: ["appointment-slots", portal, turn?.turnId, date, visitKind],
    queryFn: () =>
      api<{ slots: Slot[] }>(`${portal}/appointment/slots`, {
        query: { turnId: turn?.turnId, date, visitKind },
      }),
    enabled: !!turn && !!date,
  });
  // The appointment's own serial shows as booked, so it is never offered.
  const serials = slots.data?.slots.filter((s) => s.status === "FREE") ?? [];
  const slot = serials.find((s) => s.slotNumber === picked) ?? serials[0];

  // The server works out the new fee exactly as the move will.
  const quote = useQuery({
    queryKey: ["fee-quote", portal, "move", appointment.id, chamberId, date],
    queryFn: () =>
      api<{ allowed: boolean; fee: number | null; reason: string | null }>(
        `${portal}/appointment/${appointment.id}/reschedule-quote`,
        { query: { chamberId, date } },
      ),
    enabled: !!chamber && !!date,
    staleTime: 0,
  });
  const price = date ? quote.data : undefined;

  const move = useMutation({
    mutationFn: () =>
      api(`${portal}/appointment/${appointment.id}/reschedule`, {
        method: "POST",
        body: {
          chamberId,
          turnId: turn!.turnId,
          date,
          slotNumber: slot!.slotNumber,
          reason: reason.trim() || undefined,
        },
      }),
    onSuccess: async () => {
      await onMoved();
      onClose();
    },
    // Someone else may have taken the place: show what is left now.
    onError: () =>
      Promise.all(
        ["availability", "appointment-slots", "fee-quote"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  });

  return (
    <Modal open title="Reschedule appointment" onClose={onClose} size="lg">
      <div className="space-y-5">
        <p className="text-sm text-zinc-600">
          Now: {formatDate(appointment.appointmentDate)} at{" "}
          {formatTime(appointment.slotStartTime)}, {serialText(appointment)}.
          {visitKind === "REPORT" && " This is a report show."}
        </p>

        <Field label="Chamber">
          <Select
            value={chamber ? chamberId : ""}
            onChange={(e) => {
              setChamberId(Number(e.target.value));
              setDate(null);
              setTurnId(null);
              setSlot(null);
            }}
          >
            {!chamber && <option value="">Select chamber</option>}
            {chambers.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>
        {(chambers.error ||
          availability.error ||
          slots.error ||
          quote.error) && (
          <p role="alert" className="text-sm text-red-600">
            {errorMessage(
              chambers.error ||
                availability.error ||
                slots.error ||
                quote.error,
            )}
          </p>
        )}

        {chamber && (
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">New date</legend>
            {availability.isLoading && <Spinner />}
            {openDays?.length === 0 && (
              <p className="text-sm text-zinc-500">
                No free place in the booking window of this chamber.
              </p>
            )}
            <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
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
                    setSlot(null);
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

        {day && (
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
                  onClick={() => {
                    setTurnId(t.turnId);
                    setSlot(null);
                  }}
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

        {turn &&
          (slots.isLoading ? (
            <Spinner />
          ) : slot ? (
            <Field
              label={
                visitKind === "REPORT" && turn.report
                  ? "Report serial"
                  : "Serial"
              }
            >
              <Select
                value={slot.slotNumber}
                onChange={(e) => setSlot(Number(e.target.value))}
              >
                {serials.map((s) => (
                  <option key={s.slotNumber} value={s.slotNumber}>
                    {s.slotNumber}, {formatTime(s.startTime)}
                  </option>
                ))}
              </Select>
            </Field>
          ) : (
            <p className="text-sm text-amber-700">
              No other serial is free in this turn.
            </p>
          ))}

        <Field label="Reason (optional)">
          <Textarea
            value={reason}
            maxLength={200}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        {price && !price.allowed && (
          <p role="alert" className="text-sm text-amber-700">
            {price.reason}
          </p>
        )}
        {price?.allowed &&
          (price.fee === appointment.fee ? (
            <p className="text-sm text-zinc-600">
              The fee stays {formatMoney(appointment.fee)}.
            </p>
          ) : (
            <p className="text-sm text-amber-700">
              The fee changes from {formatMoney(appointment.fee)} to{" "}
              {formatMoney(price.fee ?? 0)}.
            </p>
          ))}
        <FormError error={move.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Keep the time
          </Button>
          <Button
            disabled={!turn || !slot || !price?.allowed}
            loading={move.isPending}
            onClick={() => move.mutate()}
          >
            Reschedule
          </Button>
        </div>
      </div>
    </Modal>
  );
}
