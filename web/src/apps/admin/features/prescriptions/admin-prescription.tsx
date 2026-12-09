"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { ErrorState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { formatDateTime } from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/admin/lib/api";
import {
  RxPortalProvider,
  type RxPortal,
} from "@/shared/prescription-editor/portal";
import { PrescriptionEditor } from "@/shared/prescription-editor/prescription-editor";
import { PrescriptionView } from "@/shared/prescription-editor/prescription-view";
import type { AppointmentDetail } from "@/apps/admin/lib/types";

export interface PrescriptionRow {
  id: number;
  sequence: number;
  status: "DRAFT" | "COMPLETED";
  completedAt: string | null;
}

/** The most prescriptions one visit can have. */
const MAX = 3;

/** The admin writes the doctor's prescription, with the doctor's own lists. */
const adminPortal = (doctorId: number): RxPortal => ({
  api,
  diagnosis: "admin/diagnosis",
  catalog: "admin/diagnosis/medicine/catalog",
  savedMedicines: "admin/diagnosis/medicine/saved",
  scope: { doctorId },
  appointments: "/admin/appointments",
  isStaff: false,
});

/** Loads the appointment, to know whose prescription it is. */
function WithDoctor({
  appointmentId,
  children,
}: {
  appointmentId: number;
  children: React.ReactNode;
}) {
  const { data, error, refetch } = useQuery({
    queryKey: ["appointment", appointmentId],
    queryFn: () => api<AppointmentDetail>(`admin/appointment/${appointmentId}`),
  });
  if (error)
    return (
      <>
        <PageHeader
          title="Prescription"
          back={{ href: "/admin/appointments", label: "Appointments" }}
        />
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </>
    );
  if (!data) return <Spinner />;
  return (
    <RxPortalProvider value={adminPortal(data.doctor.id)}>
      {children}
    </RxPortalProvider>
  );
}

export function AdminPrescriptionEditor({
  appointmentId,
}: {
  appointmentId: number;
}) {
  return (
    <WithDoctor appointmentId={appointmentId}>
      <PrescriptionEditor appointmentId={appointmentId} />
    </WithDoctor>
  );
}

export function AdminPrescriptionView({
  appointmentId,
}: {
  appointmentId: number;
}) {
  return (
    <WithDoctor appointmentId={appointmentId}>
      <PrescriptionView appointmentId={appointmentId} />
    </WithDoctor>
  );
}

/** The prescriptions of one visit, with a way to write the next. */
export function PrescriptionsCard({
  appointmentId,
  canWrite,
}: {
  appointmentId: number;
  /** False for a visit that is not (yet) open for a prescription. */
  canWrite: boolean;
}) {
  const toast = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();
  const base = `/admin/appointments/${appointmentId}`;
  const list = useQuery({
    queryKey: ["prescriptions", appointmentId],
    queryFn: () =>
      api<PrescriptionRow[]>(
        `admin/diagnosis/appointment/${appointmentId}/all`,
      ),
  });
  const refresh = () =>
    Promise.all(
      ["prescription", "prescriptions", "prescription-open"].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
  const another = useMutation({
    mutationFn: () =>
      api(`admin/diagnosis/appointment/${appointmentId}/another`, {
        method: "POST",
      }),
    onSuccess: async () => {
      await refresh();
      router.push(`${base}/prescribe`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const rows = list.data ?? [];
  const finished = rows.every((p) => p.status === "COMPLETED");
  return (
    <Card className="mt-6">
      <CardHeader
        title="Prescriptions"
        actions={
          canWrite ? (
            rows.length === 0 ? (
              <Link href={`${base}/prescribe`}>
                <Button>
                  <FileText className="size-4" aria-hidden />
                  Write prescription
                </Button>
              </Link>
            ) : finished && rows.length < MAX ? (
              <Button
                variant="secondary"
                loading={another.isPending}
                onClick={() => another.mutate()}
              >
                Write another prescription
              </Button>
            ) : undefined
          ) : undefined
        }
      />
      <CardBody>
        {list.isLoading ? (
          <Spinner />
        ) : list.error ? (
          <ErrorState
            message={errorMessage(list.error)}
            onRetry={() => list.refetch()}
          />
        ) : rows.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No prescription yet. A visit can have up to {MAX}.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {rows.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-3">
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
                      ? `${base}/prescription?n=${p.sequence}`
                      : `${base}/prescribe`
                  }
                  className="text-sm font-semibold text-teal-700 hover:underline"
                >
                  {p.status === "COMPLETED" ? "View" : "Continue"}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
