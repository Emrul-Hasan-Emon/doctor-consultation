"use client";

import { useMemo } from "react";
import { formatDate } from "@/shared/lib/format";
import { PrescriptionPages } from "@/shared/prescription/pages";
import type { SheetData } from "@/shared/prescription/types";
import {
  describe,
  medicineDetail,
  type Draft,
  type History,
  type ItemKind,
  type Prescription,
} from "@/apps/doctor/lib/prescription";

function sheetData(p: Prescription, draft: Draft): SheetData {
  const { doctor, appointment } = p;
  const patient = draft.patientDetails;
  const items = (kind: ItemKind) =>
    draft.items.filter((i) => i.kind === kind).map((i) => i.text);
  const history = (kind: keyof History) =>
    p.history[kind].map((row) =>
      (describe[kind] as (r: never) => string)(row as never),
    );

  return {
    draft: p.status === "DRAFT",
    doctor: {
      name: doctor.name,
      nameBN: doctor.nameBN,
      degrees: doctor.degrees.map((d) => d.name).join(", "),
      specialities: doctor.specialities.map((s) => s.name).join(", "),
      bmdc: doctor.bmdcCode,
      signatureUrl: doctor.signatureUrl,
    },
    date: formatDate(appointment.appointmentDate),
    patient: { ...patient, name: patient.fullName },
    medicines: draft.medicines.map((m) => ({
      name: m.brandName,
      detail: medicineDetail(m),
      usage: [m.frequency, m.duration, m.instruction]
        .filter(Boolean)
        .join(" · "),
    })),
    lines: {
      complaints: items("CHIEF_COMPLAINT"),
      vitals: history("vitals"),
      pastIllness: history("pastIllness"),
      drug: history("drug"),
      family: history("family"),
      menstrual: history("menstrual"),
      diagnosis: items("DIAGNOSIS"),
      tests: items("LAB_TEST"),
      advice: items("ADVICE"),
      followUp: [
        draft.followUpDay
          ? p.followUpDate
            ? `On ${formatDate(p.followUpDate)}`
            : `After ${draft.followUpDay} days`
          : "",
        draft.followUpComment,
      ].filter(Boolean),
    },
  };
}

/** The prescription as the patient gets it, on screen and on paper. */
export function PrescriptionSheet({
  prescription,
  draft,
}: {
  prescription: Prescription;
  draft: Draft;
}) {
  const data = useMemo(
    () => sheetData(prescription, draft),
    [prescription, draft],
  );
  return <PrescriptionPages data={data} template={prescription.template} />;
}
