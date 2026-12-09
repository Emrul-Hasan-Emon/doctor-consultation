/** Shapes of /api/doctor/diagnosis and /api/doctor/medicine. */
import type { DoctorAppointmentDetail } from "@/apps/doctor/lib/types";
import type { Ref } from "@/shared/lib/types";
import type {
  History,
  MedicineLine,
  SheetSource,
  ItemKind,
} from "@/shared/prescription/sheet-data";

export {
  describe,
  draftOf,
  medicineDetail,
  type Draft,
  type History,
  type Item,
  type ItemKind,
  type MedicineLine,
  type PatientDetails,
} from "@/shared/prescription/sheet-data";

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

export interface PastRecords extends History {
  prescriptions: {
    appointmentId: number;
    date: string;
    diagnoses: string[];
    medicines: string[];
  }[];
}

export interface Prescription extends SheetSource {
  id: number;
  sequence: number;
  completedAt: string | null;
  appointment: SheetSource["appointment"] & DoctorAppointmentDetail;
  doctor: SheetSource["doctor"] & { specialities: Ref[]; degrees: Ref[] };
}

export const HISTORY_TITLE: Record<keyof History, string> = {
  vitals: "Vitals",
  pastIllness: "Past illness",
  drug: "Drug history",
  family: "Family history",
  menstrual: "Obstetric and gynae history",
};
