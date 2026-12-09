"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Spinner } from "@/shared/ui/spinner";
import { formatDate } from "@/shared/lib/format";
import { errorMessage } from "@/shared/lib/api";
import { useRxPortal } from "./portal";
import {
  describe,
  HISTORY_TITLE,
  type History,
  type PastRecords,
} from "@/shared/prescription/editor-types";

const KINDS = Object.keys(HISTORY_TITLE) as (keyof History)[];

/** What this doctor recorded about the patient before. */
export function PastPanel({ diagnosisId }: { diagnosisId: number }) {
  const { api, diagnosis, appointments } = useRxPortal();
  const { data, error, isLoading } = useQuery({
    queryKey: ["past-records", diagnosisId],
    queryFn: () => api<PastRecords>(`${diagnosis}/${diagnosisId}/past`),
  });
  const empty =
    data && !data.prescriptions.length && KINDS.every((k) => !data[k].length);

  return (
    <Card>
      <CardHeader title="Earlier records" description="From your visits" />
      <CardBody className="space-y-5 text-sm">
        {isLoading && <Spinner />}
        {error && <p className="text-red-600">{errorMessage(error)}</p>}
        {empty && <p className="text-zinc-500">Nothing recorded before.</p>}
        {!!data?.prescriptions.length && (
          <section>
            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Prescriptions
            </h3>
            <ul className="space-y-2">
              {data.prescriptions.map((p) => (
                <li key={p.appointmentId}>
                  <Link
                    href={`${appointments}/${p.appointmentId}/prescription`}
                    target="_blank"
                    className="font-semibold text-teal-700 hover:underline"
                  >
                    {formatDate(p.date)}
                  </Link>
                  <p className="text-xs text-zinc-600">
                    {p.diagnoses.join(", ")}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {p.medicines.join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
        {data &&
          KINDS.filter((k) => data[k].length).map((kind) => (
            <section key={kind}>
              <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                {HISTORY_TITLE[kind]}
              </h3>
              <ul className="space-y-1">
                {data[kind].map((row) => (
                  <li key={row.id}>
                    <span className="text-xs text-zinc-400">
                      {formatDate(row.date)}:{" "}
                    </span>
                    {(describe[kind] as (r: never) => string)(row as never)}
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </CardBody>
    </Card>
  );
}
