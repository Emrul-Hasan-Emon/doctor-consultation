import type { FeeRule } from "@/shared/chamber/fee-rules";
/** Chambers and days off, as both the admin and doctor APIs return them. */
import type { ChamberType, Ref } from "@/shared/lib/types";
import type { ChamberPaymentMode } from "@/shared/payments/types";

export type ReportSerialMode = "SHARED" | "SEPARATE";

export interface Turn {
  id?: number;
  startTime: string;
  endTime: string;
  maxPatients: number;
  /** Places in the separate report show list; null: as many as maxPatients. */
  maxReportPatients?: number | null;
  slotDurationMinutes?: number;
  isActive?: boolean;
  sortOrder?: number;
  slotCapacity?: number;
  reportSlotCapacity?: number;
}

export interface ChamberDay {
  weekday: number;
  isOff: boolean;
  turns: Turn[];
}

export interface Chamber {
  id: number;
  doctorId: number;
  doctor: Ref;
  name: string | null;
  nameBN: string | null;
  chamberType: ChamberType;
  hospitalId: number | null;
  hospital: Ref | null;
  divisionId: number | null;
  districtId: number | null;
  division: Ref | null;
  district: Ref | null;
  address: string | null;
  fee: number;
  chargesReportFee: boolean;
  reportSerialMode: ReportSerialMode;
  paymentMode: ChamberPaymentMode;
  feeRules: FeeRule[];
  addressBN: string | null;
  description: string | null;
  descriptionBN: string | null;
  advanceBookingDays: number;
  isActive: boolean;
  days: ChamberDay[];
  createdAt: string;
  updatedAt: string;
}

export interface OffDate {
  id: number;
  date: string;
  reason: string | null;
  reasonBN: string | null;
}

export interface DoctorScheduleOverview {
  doctor: Ref & {
    consultationDurationMinutes: number;
    fee: number;
    followupFee: number;
  };
  chambers: Chamber[];
  offDates: OffDate[];
}
