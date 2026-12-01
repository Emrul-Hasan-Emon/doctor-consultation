"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { DescriptionList } from "@/shared/ui/description-list";
import { PageHeader } from "@/shared/ui/page-header";
import { Tabs, TabPanel } from "@/shared/ui/tabs";
import { ActiveBadge } from "@/shared/ui/badge";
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

  if (isLoading) return <Spinner />;
  if (error)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!d) return null;

  return (
    <>
      <PageHeader
        title={bilingual(d.name, d.nameBN)}
        description={d.specialities.map((s) => s.name).join(", ") || undefined}
        back={{ href: "/admin/doctors", label: "Doctors" }}
        actions={
          <>
            <DoctorStatusBadge status={d.status} />
            <ActiveBadge active={d.isActive} />
            <Link href={`/admin/doctors/${id}/edit`}>
              <Button variant="secondary">Edit</Button>
            </Link>
            <Link href={`/admin/doctors/${id}/prescription`}>
              <Button variant="secondary">Prescription design</Button>
            </Link>
            <Button variant="secondary" onClick={() => setResetOpen(true)}>
              Reset password
            </Button>
            <Button
              variant={d.isActive ? "danger" : "primary"}
              onClick={() => setToggleOpen(true)}
            >
              {d.isActive ? "Deactivate" : "Activate"}
            </Button>
            <Button variant="danger" onClick={() => setDeleteOpen(true)}>
              Delete
            </Button>
          </>
        }
      />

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
          { key: "staff", label: "Staff", count: d.staffCount },
          { key: "chambers", label: "Chambers", count: d.chamberCount },
          { key: "schedule", label: "Schedule" },
        ]}
      />

      <TabPanel>
        {tab === "overview" && (
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader title="Details" />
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
                    { label: "Mobile", value: d.mobile },
                    { label: "Email", value: d.email },
                    {
                      label: "Degrees",
                      value: d.degrees
                        .map((x) => bilingual(x.name, x.nameBN))
                        .join(", "),
                    },
                    {
                      label: "Hospitals",
                      value: d.hospitals
                        .map((x) => bilingual(x.name, x.nameBN))
                        .join(", "),
                    },
                    { label: "Consultation fee", value: formatMoney(d.fee) },
                    {
                      label: "Follow-up fee",
                      value: formatMoney(d.followupFee),
                    },
                    {
                      label: "Commission",
                      value: d.commission !== null ? `${d.commission}%` : null,
                    },
                    {
                      label: "Follow-up commission",
                      value: `${d.followupCommission}%`,
                    },
                    {
                      label: "Working days",
                      value: d.workDays?.map(weekdayName).join(", "),
                    },
                    {
                      label: "Visible to patients",
                      value: d.isVisible ? "Yes" : "No",
                    },
                    { label: "Present address", value: addressText(d.present) },
                    {
                      label: "Permanent address",
                      value: addressText(d.permanent),
                    },
                    {
                      label: "Experience",
                      value:
                        d.experience !== null ? `${d.experience} years` : null,
                    },
                    {
                      label: "Working at",
                      value: bilingual(d.workingAt, d.workingAtBN),
                    },
                    { label: "BMDC code", value: d.bmdcCode },
                    {
                      label: "BMDC expiry",
                      value: formatDate(d.bmdcExpiryDate),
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
                      label: "Account",
                      value: <ActiveBadge active={d.accountActive} />,
                    },
                    { label: "Created", value: formatDate(d.createdAt) },
                  ]}
                />
              </CardBody>
            </Card>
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
