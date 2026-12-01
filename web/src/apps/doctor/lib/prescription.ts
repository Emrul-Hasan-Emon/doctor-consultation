/** Shapes of /api/doctor/diagnosis and /api/doctor/medicine. */
import type { DoctorAppointmentDetail } from "@/apps/doctor/lib/types";
import type { Ref } from "@/shared/lib/types";
import type { TemplateView } from "@/shared/prescription/types";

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

export interface CatalogMedicine {
  id: number;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string | null;
  dosage: string;
  dar: string;
  isChronic: boolean;
}

export type SavedMedicine = MedicineLine & { id: number };
export type SavedItem = { id: number; kind: ItemKind; text: string };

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

export interface PastRecords extends History {
  prescriptions: {
    appointmentId: number;
    date: string;
    diagnoses: string[];
    medicines: string[];
  }[];
}

export interface Prescription {
  id: number;
  status: "DRAFT" | "COMPLETED";
  completedAt: string | null;
  followUpDay: number | null;
  followUpDate: string | null;
  followUpComment: string | null;
  appointment: DoctorAppointmentDetail & {
    patientDetails: PatientDetails | null;
  };
  doctor: {
    name: string;
    nameBN: string | null;
    bmdcCode: string | null;
    specialities: Ref[];
    degrees: Ref[];
    signatureUrl: string | null;
  };
  items: Item[];
  medicines: MedicineLine[];
  history: History;
  /** The design it is drawn with. */
  template: TemplateView;
}

/** The part of a prescription that is saved as one document. */
export interface Draft {
  items: Item[];
  medicines: MedicineLine[];
  followUpDay: number | null;
  followUpComment: string;
  patientDetails: PatientDetails;
}

export const draftOf = (p: Prescription): Draft => ({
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

export const HISTORY_TITLE: Record<keyof History, string> = {
  vitals: "Vitals",
  pastIllness: "Past illness",
  drug: "Drug history",
  family: "Family history",
  menstrual: "Obstetric and gynae history",
};

export const medicineDetail = (m: MedicineLine) =>
  [m.dosage, m.strength, m.genericName].filter(Boolean).join(" · ");
