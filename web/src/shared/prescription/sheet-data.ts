/**
 * Turns a prescription, as /api/doctor/diagnosis sends it, into the words on
 * its pages. The portal and the server's PDF page both use this.
 */
import { formatDate } from "@/shared/lib/format";
import type { SheetData, TemplateView } from "./types";

export type ItemKind = "CHIEF_COMPLAINT" | "DIAGNOSIS" | "LAB_TEST" | "ADVICE";

export interface Item {
  kind: ItemKind;
  text: string;
  code?: string | null;
}

export interface MedicineLine {
  medicineId?: number | null;
  brandName: string;
  genericName?: string | null;
  manufacturer?: string | null;
  strength?: string | null;
  dosage?: string | null;
  dar?: string | null;
  frequency?: string | null;
  duration?: string | null;
  instruction?: string | null;
  isChronic?: boolean;
}

export interface PatientDetails {
  fullName: string;
  mobile?: string;
  gender?: "Male" | "Female" | "Other";
  age?: number;
  weight?: number;
  height?: number;
}

interface Entry {
  id: number;
  date: string;
}

export interface History {
  vitals: (Entry & {
    bloodPressure: string | null;
    pulseRate: string | null;
    temperature: string | null;
    respiratoryRate: string | null;
    spo2: string | null;
  })[];
  pastIllness: (Entry & { illness: string; reportedBy: string })[];
  drug: (Entry & { drug: string; reportedBy: string })[];
  family: (Entry & { history: string })[];
  menstrual: (Entry & {
    lmp: string | null;
    edd: string | null;
    para: string | null;
    gravida: number | null;
    alc: string | null;
    marriedFor: string | null;
    menstrualCycle: string | null;
  })[];
}

/** The part of a prescription that is saved as one document. */
export interface Draft {
  items: Item[];
  medicines: MedicineLine[];
  followUpDay: number | null;
  followUpComment: string;
  patientDetails: PatientDetails;
}

/** What a page is written from. */
export interface SheetSource {
  status: "DRAFT" | "COMPLETED";
  followUpDay: number | null;
  followUpDate: string | null;
  followUpComment: string | null;
  appointment: {
    appointmentDate: string;
    patient: { name: string; mobile: string };
    patientDetails: PatientDetails | null;
  };
  doctor: {
    name: string;
    nameBN: string | null;
    bmdcCode: string | null;
    specialities: { name: string }[];
    degrees: { name: string }[];
    signatureUrl: string | null;
  };
  items: Item[];
  medicines: MedicineLine[];
  history: History;
  /** The design it is drawn with. */
  template: TemplateView;
}

export const draftOf = (p: SheetSource): Draft => ({
  items: p.items,
  medicines: p.medicines,
  followUpDay: p.followUpDay,
  followUpComment: p.followUpComment ?? "",
  patientDetails: p.appointment.patientDetails ?? {
    fullName: p.appointment.patient.name,
    mobile: p.appointment.patient.mobile,
  },
});

/** One line of a history entry, for lists and the printed page. */
export const describe = {
  vitals: (v: History["vitals"][number]) =>
    [
      v.bloodPressure && `BP ${v.bloodPressure}`,
      v.pulseRate && `Pulse ${v.pulseRate}`,
      v.temperature && `Temp ${v.temperature}`,
      v.respiratoryRate && `Resp ${v.respiratoryRate}`,
      v.spo2 && `SpO2 ${v.spo2}`,
    ]
      .filter(Boolean)
      .join(", "),
  pastIllness: (v: History["pastIllness"][number]) => v.illness,
  drug: (v: History["drug"][number]) => v.drug,
  family: (v: History["family"][number]) => v.history,
  menstrual: (v: History["menstrual"][number]) =>
    [
      v.lmp && `LMP ${v.lmp}`,
      v.edd && `EDD ${v.edd}`,
      v.menstrualCycle && `${v.menstrualCycle} cycle`,
      v.gravida !== null && `Gravida ${v.gravida}`,
      v.para && `Para ${v.para}`,
      v.alc && `ALC ${v.alc}`,
      v.marriedFor && `Married ${v.marriedFor}`,
    ]
      .filter(Boolean)
      .join(", "),
};

export const medicineDetail = (m: MedicineLine) =>
  [m.dosage, m.strength, m.genericName].filter(Boolean).join(" · ");

export function sheetData(p: SheetSource, draft: Draft): SheetData {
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
