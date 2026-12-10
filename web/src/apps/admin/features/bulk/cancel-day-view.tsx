"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { CalendarX } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable } from "@/shared/ui/data-table";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { ConfirmDialog } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { useToast } from "@/shared/ui/toast";
import { AsyncSelect } from "@/shared/forms/async-select";
import { FormError } from "@/shared/forms/form-error";
import { formatDate, todayDhaka } from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { fetchDoctorOptions } from "@/apps/admin/features/doctor-staff/doctor-options";

interface Item {
  id: number;
  slotStartTime: string;
  patientName: string;
  patientMobile: string;
  chamberName: string;
  status: string;
}
interface Result {
  dryRun: boolean;
  matched: number;
  cancelled: number;
  items: Item[];
  failed: { id: number; message: string }[];
}

/** Cancels every open booking of a doctor on one day, after showing the list. */
export function CancelDayView() {
  const toast = useToast();
  const [doctor, setDoctor] = useState<{ id: number; label: string } | null>(
    null,
  );
  const [date, setDate] = useState(todayDhaka);
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState(false);

  const body = { doctorId: doctor?.id, date, reason: reason.trim() };
  const preview = useMutation({
    mutationFn: () =>
      api<Result>("admin/bulk/cancel-day", {
        method: "POST",
        body: { ...body, dryRun: true },
      }),
  });
  const run = useMutation({
    mutationFn: () =>
      api<Result>("admin/bulk/cancel-day", { method: "POST", body }),
    onSuccess: (r) => {
      toast.success(
        `${r.cancelled} booking${r.cancelled === 1 ? "" : "s"} cancelled`,
      );
      preview.reset();
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setConfirming(false),
  });

  const result = preview.data;
  const outcome = run.data;
  const ready = !!doctor && /^\d{4}-\d{2}-\d{2}$/.test(date);

  return (
    <>
      <PageHeader
        title="Cancel a doctor's day"
        description="For a day off or an emergency: cancel every open booking of one doctor on one day"
      />
      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-4 p-4">
          <div className="w-72">
            <Field label="Doctor" required>
              <AsyncSelect
                cacheKey="bulk-doctor"
                fetchOptions={fetchDoctorOptions}
                placeholder="Choose a doctor"
                value={doctor}
                onChange={(o) => {
                  setDoctor(o);
                  preview.reset();
                }}
              />
            </Field>
          </div>
          <Field label="Date" required>
            <Input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                preview.reset();
              }}
            />
          </Field>
          <div className="min-w-64 flex-1">
            <Field label="Reason" hint="Sent to the patients. Optional.">
              <Input
                value={reason}
                maxLength={255}
                placeholder="The doctor is not available on this day"
                onChange={(e) => setReason(e.target.value)}
              />
            </Field>
          </div>
          <Button
            variant="secondary"
            disabled={!ready}
            loading={preview.isPending}
            onClick={() => preview.mutate()}
          >
            Show bookings
          </Button>
        </div>
        <div className="px-4 pb-4">
          <FormError error={preview.error ?? run.error} />
        </div>
      </Card>

      {outcome && !result && (
        <Card className="mb-6 p-4 text-sm">
          <p className="font-semibold text-zinc-900">
            {outcome.cancelled} of {outcome.matched} cancelled.
          </p>
          {outcome.failed.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-red-700">
              {outcome.failed.map((f) => (
                <li key={f.id}>
                  Booking #{f.id}: {f.message}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {result && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-4">
            <div>
              <h2 className="text-sm font-bold">
                {result.matched === 0
                  ? "No open bookings"
                  : `${result.matched} open booking${result.matched === 1 ? "" : "s"}`}{" "}
                on {formatDate(date)}
              </h2>
              <p className="mt-0.5 text-[13px] text-zinc-500">
                Visits already in progress or finished are left alone.
              </p>
            </div>
            <Button
              variant="danger"
              disabled={result.matched === 0}
              onClick={() => setConfirming(true)}
            >
              <CalendarX className="size-4" aria-hidden />
              Cancel {result.matched} booking{result.matched === 1 ? "" : "s"}
            </Button>
          </div>
          <DataTable
            columns={[
              { header: "Time", cell: (i) => i.slotStartTime },
              { header: "Patient", cell: (i) => i.patientName },
              { header: "Mobile", cell: (i) => i.patientMobile },
              { header: "Chamber", cell: (i) => i.chamberName },
              {
                header: "Status",
                cell: (i) => <Badge tone="blue">{i.status}</Badge>,
              },
            ]}
            rows={result.items}
            rowKey={(i) => i.id}
            empty={{ title: "Nothing to cancel" }}
          />
        </Card>
      )}

      <ConfirmDialog
        open={confirming}
        danger
        title="Cancel these bookings?"
        message={`${result?.matched ?? 0} booking${result?.matched === 1 ? "" : "s"} of ${doctor?.label ?? "the doctor"} on ${formatDate(date)} will be cancelled and any payment made is marked for refund. This cannot be undone in bulk.`}
        confirmLabel="Cancel bookings"
        loading={run.isPending}
        onConfirm={() => run.mutate()}
        onClose={() => setConfirming(false)}
      />
    </>
  );
}
