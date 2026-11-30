"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/shared/ui/button";
import { Card, CardHeader } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { ConfirmDialog, Modal } from "@/shared/ui/modal";
import { useToast } from "@/shared/ui/toast";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import { ApiError, errorMessage, type Api } from "@/shared/lib/api";
import { bilingual, formatDate, todayDhaka } from "@/shared/lib/format";
import type { OffDate } from "./types";

const schema = z.object({
  date: z.string().min(1, "Date is required"),
  reason: z.string(),
  reasonBN: z.string(),
  cancelAppointments: z.boolean(),
});
type Values = z.infer<typeof schema>;

interface Source {
  api: Api;
  /** Where off dates are added and removed, e.g. `doctor/schedule/off-dates`. */
  path: string;
}

/** Everything a day off can change. */
const useRefresh = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [
        "doctor-schedule",
        "appointments",
        "appointment",
        "availability",
        "summary",
      ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
    );
};

function AddOffDateModal({
  api,
  path,
  onClose,
}: Source & { onClose: () => void }) {
  const toast = useToast();
  const refresh = useRefresh();
  const [conflict, setConflict] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: "",
      reason: "",
      reasonBN: "",
      cancelAppointments: false,
    },
  });

  const mutation = useMutation({
    mutationFn: (v: Values) =>
      api<OffDate & { cancelledAppointments: number }>(path, {
        method: "POST",
        body: {
          date: v.date,
          reason: v.reason.trim() || undefined,
          reasonBN: v.reasonBN.trim() || undefined,
          cancelAppointments: v.cancelAppointments ? true : undefined,
        },
      }),
    onSuccess: async (res) => {
      await refresh();
      toast.success(
        res.cancelledAppointments
          ? `Off date added, ${res.cancelledAppointments} appointment(s) cancelled`
          : "Off date added",
      );
      onClose();
    },
    onError: (e) => {
      // 409 about existing appointments (not "already off") unlocks the cancel option.
      const booked =
        e instanceof ApiError &&
        e.status === 409 &&
        /appointment/i.test(e.messages.join(" "));
      setConflict(booked ? errorMessage(e) : null);
    },
  });

  return (
    <Modal open title="Add off date" onClose={onClose}>
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="flex flex-col gap-4"
        noValidate
      >
        <Field label="Date" required error={errors.date?.message}>
          <Input
            type="date"
            min={todayDhaka()}
            invalid={!!errors.date}
            {...register("date")}
          />
        </Field>
        <BilingualRow
          en={
            <Field label="Reason">
              <Input {...register("reason")} />
            </Field>
          }
          bn={
            <Field label="Reason (Bangla)">
              <Input lang="bn" {...register("reasonBN")} />
            </Field>
          }
        />
        {conflict && (
          <div className="flex flex-col gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <p>{conflict}</p>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-teal-600"
                {...register("cancelAppointments")}
              />
              Cancel existing appointments on that day
            </label>
          </div>
        )}
        {!conflict && <FormError error={mutation.error} />}
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Add off date
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** Upcoming days off with add and remove. */
export function OffDatesCard({
  api,
  path,
  offDates,
  description,
}: Source & { offDates: OffDate[]; description: string }) {
  const toast = useToast();
  const refresh = useRefresh();
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<OffDate | null>(null);

  const remove = useMutation({
    mutationFn: (o: OffDate) =>
      api<void>(`${path}/${o.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await refresh();
      toast.success("Off date removed");
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setDeleting(null),
  });

  const columns: Column<OffDate>[] = [
    { header: "Date", cell: (o) => formatDate(o.date) },
    { header: "Reason", cell: (o) => bilingual(o.reason, o.reasonBN) },
    {
      header: "",
      className: "text-right",
      cell: (o) => (
        <Button size="sm" variant="ghost" onClick={() => setDeleting(o)}>
          Remove
        </Button>
      ),
    },
  ];

  return (
    <>
      <Card>
        <CardHeader
          title="Off dates"
          description={description}
          actions={
            <Button size="sm" onClick={() => setAdding(true)}>
              Add off date
            </Button>
          }
        />
        <DataTable
          columns={columns}
          rows={offDates}
          rowKey={(o) => o.id}
          empty={{ title: "No upcoming off dates" }}
        />
      </Card>
      {adding && (
        <AddOffDateModal
          api={api}
          path={path}
          onClose={() => setAdding(false)}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        title="Remove off date"
        message={
          deleting
            ? `${formatDate(deleting.date)} becomes a working day again. Appointments cancelled earlier are not restored.`
            : ""
        }
        confirmLabel="Remove"
        danger
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
