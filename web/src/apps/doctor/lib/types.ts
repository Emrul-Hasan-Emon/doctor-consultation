/** Responses of the backend's /api/doctor routes. */
import type { AppointmentStatus, ChamberType, Ref } from "@/shared/lib/types";

export interface DoctorProfile {
  id: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  email: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  bmdcCode: string | null;
  profilePicUrl: string | null;
  specialities: Ref[];
  degrees: Ref[];
}

export interface DoctorAppointment {
  id: number;
  appointmentDate: string;
  slotNumber: number;
  slotStartTime: string;
  slotEndTime: string;
  status: AppointmentStatus;
  category: "NEW" | "FOLLOWUP";
  fee: number;
  patient: Ref & { mobile: string };
  chamber: Ref & { chamberType: ChamberType; hospital: Ref | null };
}

export type ActorType = "ADMIN" | "DOCTOR" | "DOCTOR_STAFF" | "PATIENT";

export interface DoctorAppointmentDetail extends DoctorAppointment {
  chamber: DoctorAppointment["chamber"] & {
    address: string | null;
    addressBN: string | null;
  };
  durationMinutes: number;
  cancelReason: string | null;
  cancelledByType: ActorType | null;
  bookedByType: ActorType;
  statusLog: {
    fromStatus: AppointmentStatus | null;
    toStatus: AppointmentStatus;
    actorType: ActorType;
    reason: string | null;
    createdAt: string;
  }[];
}

export interface DoctorPatient {
  id: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  division: Ref;
  district: Ref;
  address: string | null;
  addressBN: string | null;
  isActive: boolean;
  linkedAt: string;
}

export interface ChamberOption {
  id: number;
  name: string | null;
  nameBN: string | null;
  chamberType: ChamberType;
  hospital: Ref | null;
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
    remaining: number;
  }[];
}

export interface DoctorSummary {
  patients: number;
  chambers: number;
  completedTotal: number;
  today: {
    total: number;
    scheduled: number;
    completed: number;
    cancelled: number;
    noShow: number;
  };
  next7Days: number;
  appointments: DoctorAppointment[];
  upcoming: DoctorAppointment[];
}
