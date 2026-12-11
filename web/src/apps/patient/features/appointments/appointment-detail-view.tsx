"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { DescriptionList } from "@/shared/ui/description-list";
import { ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { StatusBadge, STATUS_LABEL } from "@/shared/ui/status-badge";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { isOpen } from "@/shared/appointments/status";
import { VISIT_LABEL } from "@/shared/appointments/visit";
import { chamberLabel } from "@/shared/lib/chamber";
import {
  bilingual,
  formatDate,
  formatDateTime,
  formatMoney,
  formatTime,
} from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/patient/lib/api";
import { Serial } from "@/apps/patient/components/serial";
import { PaymentCard } from "@/shared/payments/payment-card";
import {
  AppointmentDocuments,
  AppointmentPrescriptions,
} from "@/apps/patient/features/appointments/appointment-extras";
import type {
  PatientAppointmentDetail,
  PatientDoctor,
} from "@/apps/patient/lib/types";
import { Avatar } from "@/shared/ui/avatar";
import { T, useT } from "@/shared/i18n/translate";

function CancelModal({ id, onClose }: { id: number; onClose: () => void }) {
  const t = useT();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const cancel = useMutation({
    mutationFn: () =>
      api(`patient/appointment/${id}/cancel`, {
        method: "POST",
        body: reason.trim() ? { reason: reason.trim() } : {},
      }),
    onSuccess: async () => {
      toast.success(t("Appointment cancelled"));
      await Promise.all(
        ["appointments", "appointment", "availability"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      );
      onClose();
    },
  });
  return (
    <Modal open title="Cancel appointment" onClose={onClose} size="sm">
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">
          <T>
            Your serial becomes free for someone else. This cannot be undone.
          </T>
        </p>
        <Field label="Reason (optional)">
          <Textarea
            value={reason}
            maxLength={255}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        <FormError error={cancel.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Keep appointment
          </Button>
          <Button
            variant="danger"
            loading={cancel.isPending}
            onClick={() => cancel.mutate()}
          >
            Cancel appointment
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/** Who the visit is with: picture, specialities, degrees and experience. */
function DoctorDetails({ doctorId }: { doctorId: number }) {
  const t = useT();
  const { data: d } = useQuery({
    queryKey: ["doctor", doctorId],
    queryFn: () => api<PatientDoctor>(`patient/doctor/${doctorId}`),
  });
  if (!d) return null;
  return (
    <Card className="mb-6">
      <CardHeader title="Doctor details" />
      <CardBody className="flex gap-4">
        <Avatar name={d.name} src={d.profilePicUrl} className="size-16" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-zinc-900">
            {bilingual(d.name, d.nameBN)}
          </p>
          <p className="text-sm text-zinc-600">
            {d.specialities.map((s) => s.name).join(", ")}
          </p>
          <p className="text-xs text-zinc-500">
            {d.degrees.map((x) => x.name).join(", ")}
          </p>
          <DescriptionList
            items={[
              {
                label: "Working at",
                value: d.workingAt
                  ? bilingual(d.workingAt, d.workingAtBN)
                  : null,
              },
              {
                label: "Experience",
                value:
                  d.experience === null
                    ? null
                    : t("{n} years", { n: d.experience }),
              },
            ]}
          />
        </div>
      </CardBody>
    </Card>
  );
}

export function AppointmentDetailView({ id }: { id: number }) {
  const t = useT();
  const [cancelling, setCancelling] = useState(false);
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["appointment", id],
    queryFn: () => api<PatientAppointmentDetail>(`patient/appointment/${id}`),
  });

  if (isLoading) return <Spinner />;
  if (error || !data) {
    return <ErrorState message={errorMessage(error)} onRetry={refetch} />;
  }
  return (
    <>
      <PageHeader
        title={t("Appointment on {date}", {
          date: formatDate(data.appointmentDate),
        })}
        back={{ href: "/patient/appointments", label: "My appointments" }}
        actions={
          isOpen(data.status) && (
            <Button variant="danger" onClick={() => setCancelling(true)}>
              Cancel
            </Button>
          )
        }
      />
      {data.status === "PENDING" && (
        <p className="mb-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <T>
            The clinic has not confirmed this yet. Your serial is held for you.
          </T>
        </p>
      )}
      <Card className="mb-6">
        <CardHeader
          title="Visit"
          actions={<StatusBadge status={data.status} />}
        />
        <CardBody>
          <DescriptionList
            items={[
              {
                label: "Doctor",
                value: bilingual(data.doctor.name, data.doctor.nameBN),
              },
              { label: "Date", value: formatDate(data.appointmentDate) },
              {
                label: "Time",
                value: `${formatTime(data.slotStartTime)} to ${formatTime(data.slotEndTime)}`,
              },
              { label: "Serial", value: <Serial a={data} /> },
              { label: "Type", value: <T>{VISIT_LABEL[data.visitKind]}</T> },
              { label: "Fee", value: formatMoney(data.fee) },
              { label: "Chamber", value: <T>{chamberLabel(data.chamber)}</T> },
              {
                label: "Hospital",
                value: data.chamber.hospital
                  ? bilingual(
                      data.chamber.hospital.name,
                      data.chamber.hospital.nameBN,
                    )
                  : null,
              },
              {
                label: "Address",
                value: data.chamber.address
                  ? bilingual(data.chamber.address, data.chamber.addressBN)
                  : null,
              },
              ...(data.status === "CANCELLED"
                ? [{ label: "Cancel reason", value: data.cancelReason }]
                : []),
            ]}
          />
        </CardBody>
      </Card>
      <DoctorDetails doctorId={data.doctor.id} />
      {data.payment && (
        <PaymentCard
          payment={data.payment}
          appointmentId={id}
          portal="patient"
          api={api}
          onChanged={() => refetch()}
        />
      )}
      <div className="mb-6 space-y-6">
        <AppointmentPrescriptions id={id} />
        <AppointmentDocuments id={id} canShare={isOpen(data.status)} />
      </div>
      <Card>
        <CardHeader title="History" />
        <CardBody>
          <ol className="space-y-3 text-sm">
            {data.statusLog.map((l, i) => (
              <li key={i} className="flex flex-wrap gap-x-3">
                <span className="font-semibold text-zinc-800">
                  {l.fromStatus === null
                    ? t("Requested ({status})", {
                        status: t(STATUS_LABEL[l.toStatus]),
                      })
                    : t(STATUS_LABEL[l.toStatus])}
                </span>
                <span className="text-zinc-500">
                  {formatDateTime(l.createdAt)}
                  {l.actorName && ` · ${l.actorName}`}
                </span>
                {l.reason && <span className="text-zinc-600">{l.reason}</span>}
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>
      {cancelling && (
        <CancelModal id={id} onClose={() => setCancelling(false)} />
      )}
    </>
  );
}
