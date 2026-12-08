"use client";

import Link from "next/link";
import { serialText } from "@/shared/appointments/visit";
import { useRouter } from "next/navigation";
import { Person } from "@/shared/ui/avatar";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { StatusBadge } from "@/shared/ui/status-badge";
import { formatDate, formatMoney, formatTime } from "@/shared/lib/format";
import { Place } from "@/apps/doctor/components/place";
import type { DoctorAppointment } from "@/apps/doctor/lib/types";

const columns: Column<DoctorAppointment>[] = [
  {
    header: "Date and time",
    cell: (a) => (
      <Link
        href={`/doctor/appointments/${a.id}`}
        className="block whitespace-nowrap"
      >
        <span className="block font-semibold text-zinc-800">
          {formatDate(a.appointmentDate)}
        </span>
        <span className="block text-xs text-zinc-500">
          {formatTime(a.slotStartTime)}, {serialText(a)}
        </span>
      </Link>
    ),
  },
  {
    header: "Patient",
    cell: (a) => <Person name={a.patient.name} sub={a.patient.mobile} />,
  },
  { header: "Where", cell: (a) => <Place chamber={a.chamber} /> },
  { header: "Fee", cell: (a) => formatMoney(a.fee) },
  { header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
];

/** Appointments as a table; a row opens the appointment. */
export function AppointmentTable({
  rows,
  loading,
  error,
  onRetry,
  emptyTitle,
  hidePatient,
  hideWhere,
}: {
  rows: DoctorAppointment[] | undefined;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle: string;
  /** On a patient's own page every row is that patient. */
  hidePatient?: boolean;
  /** On a chamber's own page every row is that chamber. */
  hideWhere?: boolean;
}) {
  const router = useRouter();
  return (
    <DataTable
      columns={columns.filter(
        (c) =>
          !(hidePatient && c.header === "Patient") &&
          !(hideWhere && c.header === "Where"),
      )}
      rows={rows}
      rowKey={(a) => a.id}
      loading={loading}
      error={error}
      onRetry={onRetry}
      empty={{ title: emptyTitle }}
      onRowClick={(a) => router.push(`/doctor/appointments/${a.id}`)}
    />
  );
}
