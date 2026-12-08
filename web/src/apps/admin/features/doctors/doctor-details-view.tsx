"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { DescriptionList } from "@/shared/ui/description-list";
import { Tabs, TabPanel } from "@/shared/ui/tabs";
import { ActiveBadge } from "@/shared/ui/badge";
import { Avatar } from "@/shared/ui/avatar";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  Check,
  Copy,
  KeyRound,
  Pencil,
  RefreshCw,
  Users,
  UserCog,
} from "lucide-react";
import { JoinRequests, usePendingCount } from "@/shared/patients/join-requests";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/modal";
import { Spinner } from "@/shared/ui/spinner";
import { ErrorState } from "@/shared/ui/empty-state";
import { useToast } from "@/shared/ui/toast";
import { api, errorMessage } from "@/apps/admin/lib/api";
import {
  bilingual,
  formatDate,
  formatMoney,
  weekdayName,
} from "@/shared/lib/format";
import type { Doctor, DoctorAddress } from "@/apps/admin/lib/types";
import { DoctorStatusBadge } from "./doctor-status";
import { ResetPasswordModal } from "./reset-password-modal";
import { DoctorPatientsTab } from "./doctor-patients-tab";
import { DoctorStaffTab } from "./doctor-staff-tab";
import { DoctorChambersTab } from "./doctor-chambers-tab";
import { DoctorScheduleTab } from "./doctor-schedule-tab";

const addressText = (a: DoctorAddress) =>
  [a.address, a.subArea?.name, a.area?.name, a.district?.name, a.division?.name]
    .filter(Boolean)
    .join(", ");

/** What a patient types in the app to ask to join this doctor. */
function AccessKey({
  doctorId,
  value,
}: {
  doctorId: number;
  value: string | null;
}) {
  const toast = useToast();
  const qc = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const renew = useMutation({
    mutationFn: () =>
      api<{ accessKey: string }>(`admin/doctor/${doctorId}/access-key`, {
        method: "POST",
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["doctor", doctorId] });
      toast.success("New key made. The old one no longer works.");
      setConfirm(false);
    },
    onError: (e) => {
      toast.error(errorMessage(e));
      setConfirm(false);
    },
  });
  return (
    <>
      <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/15">
        <KeyRound className="size-4 text-teal-300" aria-hidden />
        <div className="leading-tight">
          <p className="text-[10px] font-bold uppercase tracking-widest text-teal-200/80">
            Patient key
          </p>
          <p className="font-mono text-lg font-bold tracking-[0.25em] text-white">
            {value ?? "------"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Copy the key"
          disabled={!value}
          className="ml-1 cursor-pointer rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          onClick={async () => {
            if (!value) return;
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Copy className="size-4" aria-hidden />
          )}
        </button>
        <button
          type="button"
          aria-label="Make a new key"
          className="cursor-pointer rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          onClick={() => setConfirm(true)}
        >
          <RefreshCw className="size-4" aria-hidden />
        </button>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Make a new key"
        confirmLabel="Make new key"
        loading={renew.isPending}
        message="The old key stops working at once. Patients already linked stay linked."
        onConfirm={() => renew.mutate()}
        onClose={() => setConfirm(false)}
      />
    </>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  onClick,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex cursor-pointer items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-left ring-1 ring-white/10 transition-colors hover:bg-white/10"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-teal-400/15 text-teal-300">
        <Icon className="size-4.5" aria-hidden />
      </span>
      <span>
        <span className="block text-xl font-bold leading-none text-white">
          {value}
        </span>
        <span className="text-xs text-white/60">{label}</span>
      </span>
    </button>
  );
}

export function DoctorDetailsView({ id }: { id: number }) {
  const toast = useToast();
  const qc = useQueryClient();
  const [tab, setTab] = useState("overview");
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const router = useRouter();
  const remove = useMutation({
    mutationFn: () => api<void>(`admin/doctor/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      toast.success("Doctor deleted");
      await qc.invalidateQueries({ queryKey: ["doctors"] });
      router.push("/admin/doctors");
    },
    onError: (e) => {
      toast.error(errorMessage(e));
      setDeleteOpen(false);
    },
  });
  const [toggleOpen, setToggleOpen] = useState(false);

  const {
    data: d,
    error,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["doctor", id],
    queryFn: () => api<Doctor>(`admin/doctor/${id}`),
  });

  const toggle = useMutation({
    mutationFn: (isActive: boolean) =>
      api<Doctor>(`admin/doctor/${id}`, {
        method: "PATCH",
        body: { isActive },
      }),
    onSuccess: async (saved) => {
      await qc.invalidateQueries({ queryKey: ["doctors"] });
      await qc.invalidateQueries({ queryKey: ["doctor", id] });
      toast.success(saved.isActive ? "Doctor activated" : "Doctor deactivated");
      setToggleOpen(false);
    },
    onError: (e) => {
      toast.error(errorMessage(e));
      setToggleOpen(false);
    },
  });

  const requests = usePendingCount(api, "admin/patient-request", id);

  if (isLoading) return <Spinner />;
  if (error)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!d) return null;

  return (
    <>
      <Link
        href="/admin/doctors"
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-zinc-500 hover:text-teal-700"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Doctors
      </Link>
      <section className="mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-ink-900 via-ink-800 to-ink-700 shadow-lift">
        <div className="flex flex-wrap items-start justify-between gap-6 p-6 sm:p-8">
          <div className="flex min-w-0 items-center gap-5">
            <Avatar
              name={d.name}
              src={d.profilePicUrl}
              className="size-20 rounded-2xl text-2xl ring-4 ring-white/15"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  {bilingual(d.name, d.nameBN)}
                </h1>
                <DoctorStatusBadge status={d.status} />
                <ActiveBadge active={d.isActive} />
              </div>
              <p className="mt-1 text-sm text-teal-100/80">
                {d.specialities.map((s) => s.name).join(" � ") ||
                  "No speciality yet"}
              </p>
              <p className="mt-0.5 text-sm text-white/60">
                {[d.mobile, d.email].filter(Boolean).join(" � ")}
              </p>
            </div>
          </div>
          <AccessKey doctorId={id} value={d.accessKey} />
        </div>
        <div className="grid gap-3 border-t border-white/10 bg-black/10 p-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <Stat
            icon={Users}
            label="Patients"
            value={d.patientCount}
            onClick={() => setTab("patients")}
          />
          <Stat
            icon={UserCog}
            label="Staff"
            value={d.staffCount}
            onClick={() => setTab("staff")}
          />
          <Stat
            icon={Building2}
            label="Chambers"
            value={d.chamberCount}
            onClick={() => setTab("chambers")}
          />
          <Stat
            icon={CalendarClock}
            label="Join requests"
            value={requests ?? 0}
            onClick={() => setTab("requests")}
          />
        </div>
      </section>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Link href={`/admin/doctors/${id}/edit`}>
          <Button>
            <Pencil className="size-4" aria-hidden />
            Edit
          </Button>
        </Link>
        <Link href={`/admin/doctors/${id}/prescription`}>
          <Button variant="secondary">Prescription design</Button>
        </Link>
        <Button variant="secondary" onClick={() => setResetOpen(true)}>
          Reset password
        </Button>
        <span className="flex-1" />
        <Button
          variant={d.isActive ? "secondary" : "primary"}
          onClick={() => setToggleOpen(true)}
        >
          {d.isActive ? "Deactivate" : "Activate"}
        </Button>
        <Button variant="danger" onClick={() => setDeleteOpen(true)}>
          Delete
        </Button>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete doctor"
        danger
        confirmLabel="Delete doctor"
        loading={remove.isPending}
        message="Their chambers and staff are removed and they can no longer sign in. Past appointments and prescriptions are kept. This is refused while they have upcoming bookings, or patients with no other doctor."
        onConfirm={() => remove.mutate()}
        onClose={() => setDeleteOpen(false)}
      />

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { key: "overview", label: "Overview" },
          { key: "patients", label: "Patients", count: d.patientCount },
          { key: "requests", label: "Join requests", count: requests },
          { key: "staff", label: "Staff", count: d.staffCount },
          { key: "chambers", label: "Chambers", count: d.chamberCount },
          { key: "schedule", label: "Schedule" },
        ]}
      />

      <TabPanel>
        {tab === "overview" && (
          <div className="flex flex-col gap-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader title="Profile" />
                <CardBody>
                  <DescriptionList
                    items={[
                      { label: "Name", value: d.name },
                      { label: "Name (Bangla)", value: d.nameBN },
                      {
                        label: "Specialities",
                        value: d.specialities
                          .map((x) => bilingual(x.name, x.nameBN))
                          .join(", "),
                      },
                      {
                        label: "Degrees",
                        value: d.degrees
                          .map((x) => bilingual(x.name, x.nameBN))
                          .join(", "),
                      },
                      {
                        label: "Experience",
                        value:
                          d.experience !== null
                            ? `${d.experience} years`
                            : null,
                      },
                      {
                        label: "Working at",
                        value: bilingual(d.workingAt, d.workingAtBN),
                      },
                      {
                        label: "Hospitals",
                        value: d.hospitals
                          .map((x) => bilingual(x.name, x.nameBN))
                          .join(", "),
                      },
                      { label: "BMDC code", value: d.bmdcCode },
                      {
                        label: "BMDC expiry",
                        value: formatDate(d.bmdcExpiryDate),
                      },
                    ]}
                  />
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Fees and visits" />
                <CardBody>
                  <DescriptionList
                    items={[
                      { label: "Consultation fee", value: formatMoney(d.fee) },
                      {
                        label: "Follow-up fee",
                        value: formatMoney(d.followupFee),
                      },
                      {
                        label: "Commission",
                        value:
                          d.commission !== null ? `${d.commission}%` : null,
                      },
                      {
                        label: "Follow-up commission",
                        value: `${d.followupCommission}%`,
                      },
                      {
                        label: "Consultation duration",
                        value: `${d.consultationDurationMinutes} minutes`,
                      },
                      {
                        label: "Default follow-up",
                        value:
                          d.defaultFollowUpDays !== null
                            ? `${d.defaultFollowUpDays} days`
                            : null,
                      },
                      {
                        label: "Working days",
                        value: d.workDays?.map(weekdayName).join(", "),
                      },
                      {
                        label: "Visible to patients",
                        value: d.isVisible ? "Yes" : "No",
                      },
                    ]}
                  />
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Contact and addresses" />
                <CardBody>
                  <DescriptionList
                    items={[
                      { label: "Mobile", value: d.mobile },
                      { label: "Email", value: d.email },
                      {
                        label: "Present address",
                        value: addressText(d.present),
                      },
                      {
                        label: "Permanent address",
                        value: addressText(d.permanent),
                      },
                    ]}
                  />
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Account" />
                <CardBody>
                  <DescriptionList
                    items={[
                      {
                        label: "Sign in",
                        value: <ActiveBadge active={d.accountActive} />,
                      },
                      { label: "Created", value: formatDate(d.createdAt) },
                    ]}
                  />
                </CardBody>
              </Card>
            </div>
            {(d.profilePicUrl || d.signatureUrl) && (
              <Card>
                <CardHeader title="Images" />
                <CardBody className="flex flex-wrap items-end gap-8">
                  {d.profilePicUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={d.profilePicUrl}
                      alt="Profile"
                      className="size-32 rounded-xl border border-zinc-200 object-cover"
                    />
                  )}
                  {d.signatureUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={d.signatureUrl}
                      alt="Signature"
                      className="h-20 rounded-lg border border-zinc-200 bg-white object-contain p-2"
                    />
                  )}
                </CardBody>
              </Card>
            )}
            <Card>
              <CardHeader title="Biography" />
              <CardBody className="grid gap-6 text-sm text-zinc-800 md:grid-cols-2">
                <p className="whitespace-pre-line">
                  {d.biography || <span className="text-zinc-400">-</span>}
                </p>
                <p lang="bn" className="whitespace-pre-line">
                  {d.biographyBN || <span className="text-zinc-400">-</span>}
                </p>
              </CardBody>
            </Card>
          </div>
        )}
        {tab === "patients" && <DoctorPatientsTab doctorId={id} />}
        {tab === "requests" && (
          <JoinRequests api={api} path="admin/patient-request" doctorId={id} />
        )}
        {tab === "staff" && <DoctorStaffTab doctorId={id} />}
        {tab === "chambers" && <DoctorChambersTab doctorId={id} />}
        {tab === "schedule" && <DoctorScheduleTab doctorId={id} />}
      </TabPanel>

      <ResetPasswordModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        path={`admin/doctor/${id}/reset-password`}
        subject={d.name}
      />
      <ConfirmDialog
        open={toggleOpen}
        title={d.isActive ? "Deactivate doctor" : "Activate doctor"}
        message={
          d.isActive
            ? `${d.name} will be signed out and unable to log in until activated again.`
            : `${d.name} will be able to log in again.`
        }
        confirmLabel={d.isActive ? "Deactivate" : "Activate"}
        danger={d.isActive}
        loading={toggle.isPending}
        onConfirm={() => toggle.mutate(!d.isActive)}
        onClose={() => setToggleOpen(false)}
      />
    </>
  );
}
