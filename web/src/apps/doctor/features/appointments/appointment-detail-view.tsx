"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { VISIT_LABEL } from "@/shared/appointments/visit";
import { useState } from "react";
import {
  Banknote,
  Building2,
  FileText,
  History,
  Hash,
  Stethoscope,
  Video,
  ClipboardList,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RescheduleModal } from "@/shared/appointments/reschedule-modal";
import { Button } from "@/shared/ui/button";
import { Avatar } from "@/shared/ui/avatar";
import { DetailHero } from "@/shared/ui/detail-hero";
import { PanelCard } from "@/shared/ui/panel-card";
import { DescriptionList } from "@/shared/ui/description-list";
import { ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { STATUS_LABEL, StatusBadge } from "@/shared/ui/status-badge";
import { useToast } from "@/shared/ui/toast";
import {
  CHANGE_DONE,
  isOngoing,
  isOpen,
  type ChangeableStatus,
} from "@/shared/appointments/status";
import { PaymentCard } from "@/shared/payments/payment-card";
import { StatusChangeDialog } from "@/shared/appointments/status-change-dialog";
import { FormError } from "@/shared/forms/form-error";
import { chamberLabel } from "@/shared/lib/chamber";
import {
  bilingual,
  formatDate,
  formatDateTime,
  formatMoney,
  formatTime,
  todayDhaka,
} from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { DocumentsPanel } from "@/shared/documents/documents-panel";
import { AppointmentActivity } from "@/shared/activity/appointment-activity";
import { CallLog } from "@/apps/doctor/features/calls/call-log";
import { CallPanel } from "@/apps/doctor/features/calls/call-panel";
import { loadActivity } from "@/apps/doctor/features/activity/activity-view";
import type { Prescription } from "@/apps/doctor/lib/prescription";
import type {
  ActorType,
  ChamberOption,
  DoctorAppointmentDetail,
} from "@/apps/doctor/lib/types";

const ACTOR: Record<ActorType, string> = {
  ADMIN: "Admin",
  DOCTOR: "Doctor",
  DOCTOR_STAFF: "Staff",
  PATIENT: "Patient",
};

interface PrescriptionRow {
  id: number;
  sequence: number;
  status: "DRAFT" | "COMPLETED";
  completedAt: string | null;
}

/** "HH:mm:ss" now in Dhaka, to compare with slot times. */
const timeDhaka = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(new Date());

const rescheduleChambers = async () =>
  (await api<ChamberOption[]>("doctor/chamber/options")).map((c) => ({
    id: c.id,
    label: `${chamberLabel(c)} (${formatMoney(c.fee)})`,
  }));

/** Everything a status change touches. */
const useRefresh = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      ["appointment", "appointments", "summary", "availability"].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
};

function CancelModal({
  id,
  open,
  onClose,
}: {
  id: number;
  open: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const refresh = useRefresh();
  const [reason, setReason] = useState("");
  const mutation = useMutation({
    mutationFn: () =>
      api(`doctor/appointment/${id}/cancel`, {
        method: "POST",
        body: reason.trim() ? { reason: reason.trim() } : {},
      }),
    onSuccess: async () => {
      toast.success("Appointment cancelled");
      await refresh();
      onClose();
    },
  });

  return (
    <Modal open={open} title="Cancel appointment" onClose={onClose} size="sm">
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">
          The slot becomes free again and the appointment is marked as
          cancelled. This cannot be undone.
        </p>
        <Field label="Reason (optional)">
          <Textarea
            value={reason}
            maxLength={255}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        <FormError error={mutation.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Keep appointment
          </Button>
          <Button
            variant="danger"
            loading={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            Cancel appointment
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function AppointmentDetailView({ id }: { id: number }) {
  const toast = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();
  const refresh = useRefresh();
  const [confirm, setConfirm] = useState<ChangeableStatus | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["appointment", id],
    queryFn: () => api<DoctorAppointmentDetail>(`doctor/appointment/${id}`),
  });

  const mark = useMutation({
    mutationFn: (v: { status: ChangeableStatus; note: string }) =>
      api(`doctor/appointment/${id}/status`, {
        method: "PATCH",
        body: v.note
          ? { status: v.status, note: v.note }
          : { status: v.status },
      }),
    onSuccess: async (_r, { status }) => {
      toast.success(CHANGE_DONE[status]);
      await refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setConfirm(null),
  });

  // 404 until a prescription is started.
  const prescription = useQuery({
    queryKey: ["prescription", id],
    queryFn: () => api<Prescription>(`doctor/diagnosis/appointment/${id}`),
  });

  const all = useQuery({
    queryKey: ["prescriptions", id],
    queryFn: () =>
      api<PrescriptionRow[]>(`doctor/diagnosis/appointment/${id}/all`),
  });
  const another = useMutation({
    mutationFn: () =>
      api(`doctor/diagnosis/appointment/${id}/another`, { method: "POST" }),
    onSuccess: async () => {
      await Promise.all(
        ["prescription", "prescriptions", "prescription-open"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      );
      router.push(`/doctor/appointments/${id}/prescribe`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const back = { href: "/doctor/appointments", label: "Appointments" };
  if (isLoading) return <Spinner />;
  if (error || !data)
    return (
      <>
        <PageHeader title="Appointment" back={back} />
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </>
    );

  const today = todayDhaka();
  const open = isOpen(data.status);
  const ongoing = isOngoing(data.status);
  const written =
    data.status !== "PENDING" &&
    !["CANCELLED", "NO_SHOW"].includes(data.status);
  const busy = mark.isPending;
  const finished = prescription.data?.status === "COMPLETED";
  // The server has the final say; these only hide what it would refuse.
  const canStart = data.status === "CONFIRMED" && data.appointmentDate <= today;
  const canNoShow =
    data.status === "CONFIRMED" &&
    (data.appointmentDate < today ||
      (data.appointmentDate === today && data.slotStartTime <= timeDhaka()));
  const online = data.chamber.chamberType === "ONLINE";

  return (
    <>
      <DetailHero
        back={back}
        avatar={
          <Avatar
            name={data.patient.name}
            className="size-20 rounded-2xl text-2xl ring-4 ring-white/15"
          />
        }
        title={bilingual(data.patient.name, data.patient.nameBN)}
        badges={<StatusBadge status={data.status} />}
        lines={[
          `${formatDate(data.appointmentDate)}, ${formatTime(data.slotStartTime)}`,
          `${chamberLabel(data.chamber)} · ${data.patient.mobile}`,
        ]}
        stats={[
          {
            icon: Hash,
            label: data.reportSerial ? "Report serial" : "Serial",
            value: data.slotNumber,
          },
          { icon: Banknote, label: "Fee", value: formatMoney(data.fee) },
          {
            icon: Stethoscope,
            label: "Visit type",
            value: VISIT_LABEL[data.visitKind],
          },
          {
            icon: online ? Video : Building2,
            label: "Where",
            value: online ? "Online" : "Chamber",
          },
        ]}
        actions={
          <>
            {written && (
              <Link
                href={`/doctor/appointments/${id}/${finished ? "prescription" : "prescribe"}`}
              >
                <Button>
                  <FileText className="size-4" aria-hidden />
                  {finished
                    ? "View prescription"
                    : prescription.data
                      ? "Continue prescription"
                      : "Write prescription"}
                </Button>
              </Link>
            )}
            {data.status === "PENDING" && (
              <Button loading={busy} onClick={() => setConfirm("CONFIRMED")}>
                Confirm
              </Button>
            )}
            {canStart && (
              <Button loading={busy} onClick={() => setConfirm("IN_PROGRESS")}>
                Start consultation
              </Button>
            )}
            {data.status === "IN_PROGRESS" && (
              <Button
                variant="secondary"
                loading={busy}
                onClick={() => setConfirm("ON_HOLD")}
              >
                Put on hold
              </Button>
            )}
            {data.status === "ON_HOLD" && (
              <Button
                variant="secondary"
                loading={busy}
                onClick={() => setConfirm("IN_PROGRESS")}
              >
                Resume
              </Button>
            )}
            {ongoing && (
              <Button
                variant="secondary"
                onClick={() => setConfirm("COMPLETED")}
              >
                Mark completed
              </Button>
            )}
            {canNoShow && (
              <Button variant="secondary" onClick={() => setConfirm("NO_SHOW")}>
                No show
              </Button>
            )}
            {open && (
              <Button variant="secondary" onClick={() => setMoveOpen(true)}>
                Reschedule
              </Button>
            )}
            {open && (
              <Button variant="danger" onClick={() => setCancelOpen(true)}>
                Cancel
              </Button>
            )}
          </>
        }
      />

      <div className="space-y-6">
        {online && (
          <CallPanel
            appointmentId={id}
            patientName={data.patient.name}
            status={data.status}
          />
        )}
        <PanelCard
          icon={ClipboardList}
          title="Visit"
          actions={<StatusBadge status={data.status} />}
          bodyClassName="p-5"
        >
          <>
            <DescriptionList
              items={[
                {
                  label: "Patient",
                  value: (
                    <Link
                      href={`/doctor/patients/${data.patient.id}`}
                      className="text-teal-700 hover:underline"
                    >
                      {data.patient.name}
                    </Link>
                  ),
                },
                { label: "Mobile", value: data.patient.mobile },
                {
                  label: "Type",
                  value: online ? "Online" : "At the chamber",
                },
                { label: "Chamber", value: chamberLabel(data.chamber) },
                ...(online
                  ? []
                  : [
                      {
                        label: "Address",
                        value: bilingual(
                          data.chamber.address,
                          data.chamber.addressBN,
                        ),
                      },
                    ]),
                {
                  label: "Time",
                  value: `${formatTime(data.slotStartTime)} to ${formatTime(data.slotEndTime)}`,
                },
                { label: "Visit type", value: VISIT_LABEL[data.visitKind] },
                {
                  label: data.reportSerial ? "Report serial" : "Serial",
                  value: data.slotNumber,
                },
                { label: "Fee", value: formatMoney(data.fee) },
                {
                  label: "Category",
                  value: data.category === "NEW" ? "New" : "Follow-up",
                },
                {
                  label: "Booked by",
                  value: data.bookedByName
                    ? `${data.bookedByName} (${ACTOR[data.bookedByType]})`
                    : ACTOR[data.bookedByType],
                },
                ...(data.status === "CANCELLED"
                  ? [{ label: "Cancel reason", value: data.cancelReason }]
                  : []),
              ]}
            />
          </>
        </PanelCard>

        {(all.data?.length ?? 0) > 0 && (
          <PanelCard
            icon={FileText}
            title="Prescriptions"
            description="A visit can have up to three prescriptions."
            actions={
              all.data &&
              all.data.length < 3 &&
              all.data.every((p) => p.status === "COMPLETED") &&
              written ? (
                <Button
                  variant="secondary"
                  loading={another.isPending}
                  onClick={() => another.mutate()}
                >
                  Write another prescription
                </Button>
              ) : undefined
            }
            bodyClassName="p-0"
          >
            <ul className="divide-y divide-zinc-100">
              {all.data?.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="flex-1 text-sm">
                    <p className="font-semibold text-zinc-800">
                      Prescription {p.sequence}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {p.status === "COMPLETED"
                        ? `Completed ${formatDateTime(p.completedAt ?? "")}`
                        : "Draft, not completed yet"}
                    </p>
                  </div>
                  <Link
                    href={
                      p.status === "COMPLETED"
                        ? `/doctor/appointments/${id}/prescription?n=${p.sequence}`
                        : `/doctor/appointments/${id}/prescribe`
                    }
                    className="text-sm font-semibold text-teal-700 hover:underline"
                  >
                    {p.status === "COMPLETED" ? "View" : "Continue"}
                  </Link>
                </li>
              ))}
            </ul>
          </PanelCard>
        )}
        <DocumentsPanel
          api={api}
          base="doctor/document"
          appointmentId={id}
          canAdd={data.status !== "CANCELLED"}
        />
        {data.payment && (
          <PaymentCard
            payment={data.payment}
            appointmentId={id}
            portal="doctor"
            api={api}
            onChanged={() =>
              Promise.all([
                refetch(),
                queryClient.invalidateQueries({ queryKey: ["payments"] }),
              ])
            }
          />
        )}
        {online && <CallLog appointmentId={id} />}
        <PanelCard icon={History} title="History" bodyClassName="p-0">
          <ul className="divide-y divide-zinc-100">
            {data.statusLog.map((l) => (
              <li key={l.createdAt} className="px-6 py-3 text-sm">
                <p className="font-semibold text-zinc-800">
                  {!l.fromStatus
                    ? "Booked"
                    : l.fromStatus === l.toStatus
                      ? "Rescheduled"
                      : `${STATUS_LABEL[l.fromStatus]} to ${STATUS_LABEL[l.toStatus]}`}
                </p>
                <p className="text-xs text-zinc-500">
                  {l.actorName
                    ? `${l.actorName} (${ACTOR[l.actorType]})`
                    : ACTOR[l.actorType]}
                  , {formatDateTime(l.createdAt)}
                </p>
                {l.reason && (
                  <p className="mt-1 text-sm text-zinc-700">{l.reason}</p>
                )}
              </li>
            ))}
          </ul>
        </PanelCard>
      </div>

      <AppointmentActivity
        portal="doctor"
        appointmentId={id}
        load={loadActivity}
      />

      <StatusChangeDialog
        status={confirm}
        loading={mark.isPending}
        onConfirm={(status, note) => mark.mutate({ status, note })}
        onClose={() => setConfirm(null)}
      />
      {moveOpen && (
        <RescheduleModal
          api={api}
          portal="doctor"
          appointment={data}
          loadChambers={rescheduleChambers}
          onClose={() => setMoveOpen(false)}
          onMoved={() => {
            toast.success("Appointment rescheduled");
            return refresh();
          }}
        />
      )}
      {cancelOpen && (
        <CancelModal id={id} open onClose={() => setCancelOpen(false)} />
      )}
    </>
  );
}
