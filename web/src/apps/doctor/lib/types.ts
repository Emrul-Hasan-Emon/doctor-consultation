/** Responses of the backend's /api/doctor routes. */
import type { AppointmentStatus, ChamberType, Ref } from "@/shared/lib/types";
import type { PaymentView, PaymentStatus } from "@/shared/payments/types";
import type { ListCounts } from "@/shared/appointments/visit";
import type { VisitKind } from "@/shared/chamber/fee-rules";
import type {
  DocumentType,
  StaffAddress,
  StaffDocument,
} from "@/shared/staff/staff-extras";

export interface PortalUser {
  type: "DOCTOR" | "DOCTOR_STAFF";
  profileId: number;
  name: string;
  mobile: string;
  doctorId: number;
}

export interface StaffMember {
  id: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  email: string | null;
  isActive: boolean;
  profilePicUrl: string | null;
  signatureUrl: string | null;
  present: StaffAddress;
  permanent: StaffAddress;
  media: StaffDocument[];
  missingDocuments: DocumentType[];
}

export interface DoctorProfile {
  id: number;
  /** What a patient types in the app to ask to join you. */
  accessKey: string | null;
  name: string;
  nameBN: string | null;
  mobile: string;
  email: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  bmdcCode: string | null;
  profilePicUrl: string | null;
  specialities: Ref[];
  degrees: Ref[];
  signatureUrl: string | null;
  biography: string | null;
  biographyBN: string | null;
  workingAt: string | null;
  workingAtBN: string | null;
  experience: number | null;
  consultationDurationMinutes: number;
  fee: number;
  followupFee: number;
  presentDivisionId: number | null;
  presentDistrictId: number | null;
  presentAreaId: number | null;
  presentSubAreaId: number | null;
  presentAddress: string | null;
  permanentDivisionId: number | null;
  permanentDistrictId: number | null;
  permanentAreaId: number | null;
  permanentSubAreaId: number | null;
  permanentAddress: string | null;
}

export interface DoctorAppointment {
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
  /** When the patient was noted as arrived at the chamber. */
  arrivedAt: string | null;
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
  chamberTurn: { id: number; startTime: string; endTime: string };
  cancelReason: string | null;
  cancelledByType: ActorType | null;
  bookedByType: ActorType;
  /** Who booked it, as recorded at the time. */
  bookedByName: string | null;
  payment: PaymentView | null;
  statusLog: {
    fromStatus: AppointmentStatus | null;
    toStatus: AppointmentStatus;
    actorType: ActorType;
    actorName: string | null;
    reason: string | null;
    createdAt: string;
  }[];
}

export interface DoctorPatient {
  id: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  division: Ref | null;
  district: Ref | null;
  address: string | null;
  addressBN: string | null;
  profilePicUrl: string | null;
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
    booked: number;
    remaining: number;
    report: ListCounts | null;
  }[];
}

export interface StatusCounts {
  total: number;
  pending: number;
  confirmed: number;
  inProgress: number;
  onHold: number;
  completed: number;
  cancelled: number;
  noShow: number;
}

export interface DoctorSummary {
  patients: number;
  chambers: number;
  staff: number;
  completedTotal: number;
  today: StatusCounts;
  /** Appointments of all dates, by status. */
  allTime: StatusCounts;
  next7Days: number;
  appointments: DoctorAppointment[];
  upcoming: DoctorAppointment[];
}
