"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { ExportButton } from "@/shared/ui/export-button";
import { PageHeader } from "@/shared/ui/page-header";
import { AsyncSelect } from "@/shared/forms/async-select";
import { formatDate, formatMoney, todayDhaka } from "@/shared/lib/format";
import { api, download, errorMessage } from "@/apps/admin/lib/api";
import { fetchDoctorOptions } from "@/apps/admin/features/doctor-staff/doctor-options";

interface Counts {
  total: number;
  completed: number;
  cancelled: number;
  noShow: number;
  open: number;
  fees: number;
}
interface Report {
  from: string;
  to: string;
  totals: Counts;
  byDoctor: (Counts & { doctorId: number; doctorName: string })[];
  byDay: (Counts & { date: string })[];
}

const monthStart = () => `${todayDhaka().slice(0, 8)}01`;

const countColumns = <T extends Counts>(): Column<T>[] => [
  { header: "Visits", className: "text-right", cell: (r) => r.total },
  { header: "Completed", className: "text-right", cell: (r) => r.completed },
  { header: "Cancelled", className: "text-right", cell: (r) => r.cancelled },
  { header: "No-show", className: "text-right", cell: (r) => r.noShow },
  { header: "Open", className: "text-right", cell: (r) => r.open },
  {
    header: "Fees of completed",
    className: "text-right",
    cell: (r) => formatMoney(r.fees),
  },
];

function Tile({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
        {label}
      </p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-900">
        {value}
      </p>
    </Card>
  );
}

/** Visits and fees in a date range, per doctor and per day. */
export function ReportsView() {
  const [from, setFrom] = useState(monthStart);
  const [to, setTo] = useState(todayDhaka);
  const [doctor, setDoctor] = useState<{ id: number; label: string } | null>(
    null,
  );
  const query = { from, to, doctorId: doctor?.id };
  const ready =
    /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to);

  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["report-summary", query],
    queryFn: () => api<Report>("admin/report/appointments/summary", { query }),
    enabled: ready,
    placeholderData: (prev) => prev,
  });
  const t = data?.totals;

  return (
    <>
      <PageHeader
        title="Reports"
        description="Visits and fees by doctor and by day"
        actions={
          <ExportButton
            label="Export by doctor"
            onExport={() =>
              download(
                "admin/report/appointments/summary.csv",
                query,
                `visit-summary-${from}-${to}.csv`,
              )
            }
          />
        }
      />
      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-4 p-4">
          <Field label="From">
            <Input
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
            />
          </Field>
          <Field label="To">
            <Input
              type="date"
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
            />
          </Field>
          <div className="w-64">
            <Field label="Doctor">
              <AsyncSelect
                cacheKey="report-doctor"
                fetchOptions={fetchDoctorOptions}
                placeholder="All doctors"
                clearable
                value={doctor}
                onChange={setDoctor}
              />
            </Field>
          </div>
        </div>
      </Card>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-6">
        <Tile label="Visits" value={t?.total ?? "-"} />
        <Tile label="Completed" value={t?.completed ?? "-"} />
        <Tile label="Cancelled" value={t?.cancelled ?? "-"} />
        <Tile label="No-show" value={t?.noShow ?? "-"} />
        <Tile label="Open" value={t?.open ?? "-"} />
        <Tile label="Fees of completed" value={t ? formatMoney(t.fees) : "-"} />
      </div>

      <div className="flex flex-col gap-6">
        <Card>
          <h2 className="border-b border-zinc-200 px-4 py-3 text-sm font-bold">
            By doctor
          </h2>
          <DataTable
            columns={[
              { header: "Doctor", cell: (r) => r.doctorName },
              ...countColumns<Report["byDoctor"][number]>(),
            ]}
            rows={data?.byDoctor}
            rowKey={(r) => r.doctorId}
            loading={isLoading || isFetching}
            error={error ? errorMessage(error) : null}
            onRetry={() => refetch()}
            empty={{ title: "No visits in this range" }}
          />
        </Card>
        <Card>
          <h2 className="border-b border-zinc-200 px-4 py-3 text-sm font-bold">
            By day
          </h2>
          <DataTable
            columns={[
              { header: "Date", cell: (r) => formatDate(r.date) },
              ...countColumns<Report["byDay"][number]>(),
            ]}
            rows={data?.byDay}
            rowKey={(r) => r.date}
            loading={isLoading || isFetching}
            empty={{ title: "No visits in this range" }}
          />
        </Card>
      </div>
    </>
  );
}
