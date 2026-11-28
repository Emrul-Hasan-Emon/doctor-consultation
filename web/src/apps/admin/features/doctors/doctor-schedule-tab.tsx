"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { ConfirmDialog, Modal } from "@/shared/ui/modal";
import { Spinner } from "@/shared/ui/spinner";
import { ErrorState } from "@/shared/ui/empty-state";
import { useToast } from "@/shared/ui/toast";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import { ApiError, api, errorMessage } from "@/apps/admin/lib/api";
import { bilingual, formatDate, todayDhaka } from "@/shared/lib/format";
import type { DoctorScheduleOverview, OffDate } from "@/apps/admin/lib/types";
import { WeeklyTimetable } from "@/apps/admin/features/chambers/weekly-timetable";

const schema = z.object({
  date: z.string().min(1, "Date is required"),
  reason: z.string(),
  reasonBN: z.string(),
  cancelAppointments: z.boolean(),
});
type Values = z.infer<typeof schema>;

function AddOffDateModal({
  open,
  onClose,
  doctorId,
}: {
  open: boolean;
  onClose: () => void;
  doctorId: number;
}) {
  const toast = useToast();
  const qc = useQueryClient();
  const [conflict, setConflict] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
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

  const close = () => {
    setConflict(null);
    reset();
    onClose();
  };

  const mutation = useMutation({
    mutationFn: (v: Values) =>
      api<OffDate & { cancelledAppointments: number }>(
        `admin/schedule/doctors/${doctorId}/off-dates`,
        {
          method: "POST",
          body: {
            date: v.date,
            reason: v.reason.trim() || undefined,
            reasonBN: v.reasonBN.trim() || undefined,
            cancelAppointments: v.cancelAppointments ? true : undefined,
          },
        },
      ),
    onSuccess: async (res) => {
      await qc.invalidateQueries({ queryKey: ["doctor-schedule", doctorId] });
      toast.success(
        res.cancelledAppointments
          ? `Off date added, ${res.cancelledAppointments} appointment(s) cancelled`
          : "Off date added",
      );
      close();
    },
    onError: (e) => {
      // 409 about existing appointments (not "already off") unlocks the cancel option.
      if (
        e instanceof ApiError &&
        e.status === 409 &&
        /appointment/i.test(e.messages.join(" "))
      ) {
        setConflict(errorMessage(e));
      } else {
        setConflict(null);
      }
    },
  });

  return (
    <Modal open={open} title="Add off date" onClose={close}>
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
            onClick={close}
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

export function DoctorScheduleTab({ doctorId }: { doctorId: number }) {
  const toast = useToast();
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<OffDate | null>(null);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["doctor-schedule", doctorId],
    queryFn: () =>
      api<DoctorScheduleOverview>(`admin/schedule/doctors/${doctorId}`),
  });

  const remove = useMutation({
    mutationFn: (o: OffDate) =>
      api<void>(`admin/schedule/doctors/${doctorId}/off-dates/${o.id}`, {
        method: "DELETE",
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["doctor-schedule", doctorId] });
      toast.success("Off date removed");
      setDeleting(null);
    },
    onError: (e) => {
      toast.error(errorMessage(e));
      setDeleting(null);
    },
  });

  if (isLoading) return <Spinner />;
  if (error)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!data) return null;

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
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader
          title="Weekly schedule"
          description={`Chambers and online hours together. Select a block to edit it. Consultation duration ${data.doctor.consultationDurationMinutes} minutes.`}
        />
        <CardBody>
          {data.chambers.length === 0 ? (
            <p className="text-sm text-zinc-500">No chambers yet.</p>
          ) : (
            <WeeklyTimetable chambers={data.chambers} />
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Off dates"
          description="Upcoming days the doctor is unavailable"
          actions={
            <Button size="sm" onClick={() => setAdding(true)}>
              Add off date
            </Button>
          }
        />
        <DataTable
          columns={columns}
          rows={data.offDates}
          rowKey={(o) => o.id}
          empty={{ title: "No upcoming off dates" }}
        />
      </Card>

      <AddOffDateModal
        open={adding}
        onClose={() => setAdding(false)}
        doctorId={doctorId}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Remove off date"
        message={
          deleting
            ? `The doctor becomes available again on ${formatDate(deleting.date)}. Appointments cancelled earlier are not restored.`
            : ""
        }
        confirmLabel="Remove"
        danger
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
