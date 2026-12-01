import type { ReactNode } from "react";
import { formatDate } from "@/shared/lib/format";
import {
  describe,
  HISTORY_TITLE,
  medicineDetail,
  type Draft,
  type History,
  type ItemKind,
  type Prescription,
} from "@/apps/doctor/lib/prescription";

const KINDS = Object.keys(HISTORY_TITLE) as (keyof History)[];

function Block({ title, lines }: { title: string; lines: string[] }) {
  if (!lines.length) return null;
  return (
    <section className="break-inside-avoid">
      <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
        {title}
      </h3>
      <ul className="space-y-0.5">
        {lines.map((line, i) => (
          <li key={i} className="break-words">
            {line}
          </li>
        ))}
      </ul>
    </section>
  );
}

const Detail = ({ children }: { children: ReactNode }) => (
  <span className="whitespace-nowrap">{children}</span>
);

/** The prescription as the patient gets it, on screen and on paper. */
export function PrescriptionSheet({
  prescription: p,
  draft,
}: {
  prescription: Prescription;
  draft: Draft;
}) {
  const { appointment: a, doctor } = p;
  const patient = draft.patientDetails;
  const of = (kind: ItemKind) =>
    draft.items.filter((i) => i.kind === kind).map((i) => i.text);

  return (
    <article className="mx-auto max-w-3xl bg-white p-8 text-sm text-zinc-800 print:max-w-none print:p-0">
      <header className="flex justify-between gap-6 border-b-2 border-teal-700 pb-4">
        <div>
          <p className="text-xl font-bold text-zinc-900">{doctor.name}</p>
          {doctor.nameBN && <p>{doctor.nameBN}</p>}
          <p>{doctor.degrees.map((d) => d.name).join(", ")}</p>
          <p>{doctor.specialities.map((s) => s.name).join(", ")}</p>
          {doctor.bmdcCode && <p>BMDC {doctor.bmdcCode}</p>}
        </div>
        <div className="text-right">
          <p className="font-bold">Doctor Consultation</p>
          <p>{formatDate(a.appointmentDate)}</p>
          {p.status === "DRAFT" && (
            <p className="mt-1 font-bold uppercase text-amber-700">
              Draft, not valid
            </p>
          )}
        </div>
      </header>

      <p className="flex flex-wrap gap-x-5 gap-y-1 border-b border-zinc-200 py-3">
        <Detail>
          <b>{patient.fullName}</b>
        </Detail>
        {patient.age !== undefined && <Detail>Age {patient.age}</Detail>}
        {patient.gender && <Detail>{patient.gender}</Detail>}
        {patient.weight !== undefined && <Detail>{patient.weight} kg</Detail>}
        {patient.height !== undefined && <Detail>{patient.height} cm</Detail>}
        {patient.mobile && <Detail>{patient.mobile}</Detail>}
      </p>

      <div className="grid grid-cols-[1fr_2fr] gap-6 py-4">
        <div className="space-y-4 border-r border-zinc-200 pr-4">
          <Block title="Chief complaints" lines={of("CHIEF_COMPLAINT")} />
          {KINDS.map((kind) => (
            <Block
              key={kind}
              title={HISTORY_TITLE[kind]}
              lines={p.history[kind].map((row) =>
                (describe[kind] as (r: never) => string)(row as never),
              )}
            />
          ))}
          <Block title="Diagnosis" lines={of("DIAGNOSIS")} />
          <Block title="Investigations" lines={of("LAB_TEST")} />
        </div>
        <div className="space-y-5">
          <section>
            <p className="mb-2 text-2xl font-bold text-teal-700">Rx</p>
            <ol className="space-y-3">
              {draft.medicines.map((m, i) => (
                <li key={i} className="break-inside-avoid">
                  <p className="font-semibold text-zinc-900">
                    {i + 1}. {m.brandName}
                  </p>
                  <p className="text-xs text-zinc-500">{medicineDetail(m)}</p>
                  <p>
                    {[m.frequency, m.duration, m.instruction]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </li>
              ))}
            </ol>
          </section>
          <Block title="Advice" lines={of("ADVICE")} />
          <Block
            title="Follow-up"
            lines={[
              draft.followUpDay
                ? p.followUpDate
                  ? `On ${formatDate(p.followUpDate)}`
                  : `After ${draft.followUpDay} days`
                : "",
              draft.followUpComment,
            ].filter(Boolean)}
          />
        </div>
      </div>

      <footer className="flex justify-end pt-8">
        <div className="min-w-48 text-center">
          {p.status === "COMPLETED" && doctor.signatureUrl && (
            // A short-lived private link, outside the Next image optimizer.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={doctor.signatureUrl}
              alt="Signature"
              className="mx-auto h-14 object-contain"
            />
          )}
          <p className="border-t border-zinc-400 pt-1">{doctor.name}</p>
        </div>
      </footer>
    </article>
  );
}
