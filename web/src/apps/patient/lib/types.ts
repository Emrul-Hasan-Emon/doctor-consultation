/** Responses of the backend's /api/patient routes. */
import type { AppointmentStatus, ChamberType, Ref } from "@/shared/lib/types";
import type { PaymentView, PaymentStatus } from "@/shared/payments/types";
import type { ListCounts } from "@/shared/appointments/visit";
import type { VisitKind } from "@/shared/chamber/fee-rules";

export interface PortalUser {
  type: "PATIENT";
  profileId: number;
  name: string;
  mobile: string;
  /** The doctor chosen at sign in; null until one is chosen. */
  doctorId: number | null;
}

export interface PatientProfile {
  id: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  division: string | null;
  district: string | null;
  address: string | null;
  addressBN: string | null;
}

export interface PatientDoctor {
  id: number;
  name: string;
  nameBN: string | null;
  profilePicUrl: string | null;
  specialities: Ref[];
  degrees: Ref[];
  workingAt: string | null;
  workingAtBN: string | null;
  experience: number | null;
  biography: string | null;
  biographyBN: string | null;
}

export interface PatientChamber {
  id: number;
  name: string | null;
  nameBN: string | null;
  chamberType: ChamberType;
  hospital: Ref | null;
  address: string | null;
  fee: number;
  advanceBookingDays: number;
}

export interface AvailabilityDay {
  date: string;
  weekday: number;
  isOpen: boolean;
  closedReason: string | null;
  turns: {
    turnId: number;
    startTime: string;
    endTime: string;
    fee: number;
    capacity: number;
    booked: number;
    remaining: number;
    report: ListCounts | null;
  }[];
}

export interface PatientAppointment {
  paymentStatus: PaymentStatus;
  id: number;
  appointmentDate: string;
  slotNumber: number;
  reportSerial: boolean;
  visitKind: VisitKind;
  slotStartTime: string;
  slotEndTime: string;
  status: AppointmentStatus;
  category: "NEW" | "FOLLOW_UP";
  fee: number;
  doctor: Ref;
  chamber: Ref & { chamberType: ChamberType; hospital: Ref | null };
}

export interface PatientAppointmentDetail extends PatientAppointment {
  chamber: PatientAppointment["chamber"] & {
    address: string | null;
    addressBN: string | null;
  };
  durationMinutes: number;
  cancelReason: string | null;
  payment: PaymentView | null;
  statusLog: {
    fromStatus: AppointmentStatus | null;
    toStatus: AppointmentStatus;
    actorType: "ADMIN" | "DOCTOR" | "DOCTOR_STAFF" | "PATIENT";
    actorName: string | null;
    reason: string | null;
    createdAt: string;
  }[];
}
