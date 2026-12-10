/** Mirrors docs/api/admin-api-contract.md. Keep in sync with the backend. */
import type { FeeRule } from "@/shared/chamber/fee-rules";
import type { AppointmentStatus, ChamberType, Ref } from "@/shared/lib/types";
import type { PaymentView, PaymentStatus } from "@/shared/payments/types";
import type { ListCounts } from "@/shared/appointments/visit";
import type { VisitKind } from "@/shared/chamber/fee-rules";
import type {
  DocumentType,
  StaffAddress,
  StaffDocument,
} from "@/shared/staff/staff-extras";

export type {
  Chamber,
  ChamberDay,
  DoctorScheduleOverview,
  OffDate,
  Turn,
} from "@/shared/chamber/types";
export type {
  AppointmentStatus,
  ChamberType,
  PageMeta,
  Paginated,
  Ref,
} from "@/shared/lib/types";

export type PrescriptionType = "GENERAL" | "NUTRITIONIST" | "OTHER";
export type ActorType = "ADMIN" | "DOCTOR" | "DOCTOR_STAFF" | "PATIENT";

export type AdminRole = "SUPER_ADMIN" | "ADMIN";

export interface AdminMe {
  accountId: number;
  type: "ADMIN";
  profileId: number;
  name: string;
  mobile: string;
  email: string | null;
  role?: AdminRole;
}

export interface AdminSettings {
  clinicName: string;
  callRingSeconds: number;
}

/** An admin account, as listed under Admin team. */
export interface AdminUser {
  id: number;
  firstName: string;
  lastName: string | null;
  name: string;
  mobile: string;
  email: string | null;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export type Division = Ref;
export interface District extends Ref {
  divisionId: number;
}

export interface Speciality {
  id: number;
  name: string;
  nameBN: string | null;
  title: string | null;
  titleBN: string | null;
  description: string | null;
  descriptionBN: string | null;
  value: string;
  icon: string | null;
  prescriptionType: PrescriptionType;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Hospital {
  id: number;
  name: string;
  nameBN: string | null;
  imagePath: string | null;
  imageUrl: string | null;
  address: string | null;
  addressBN: string | null;
  description: string | null;
  descriptionBN: string | null;
  isActive: boolean;
  divisionId: number;
  districtId: number;
  areaId: number | null;
  subAreaId: number | null;
  division: Ref;
  district: Ref;
  area: Ref | null;
  subArea: Ref | null;
  createdAt: string;
  updatedAt: string;
}

export type GeoLevel = "division" | "district" | "area" | "sub-area";

export interface GeoItem {
  id: number;
  name: string;
  nameBN: string | null;
  isActive: boolean;
  divisionId?: number;
  districtId?: number;
  areaId?: number;
  division?: Ref;
  district?: Ref;
  area?: Ref;
}

export interface Degree {
  id: number;
  name: string;
  nameBN: string | null;
  title: string | null;
  titleBN: string | null;
  description: string | null;
  descriptionBN: string | null;
  value: string;
  icon: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Medicine {
  id: number;
  manufacturer: string;
  brandName: string;
  genericName: string;
  strength: string | null;
  dosage: string;
  dar: string;
  isChronic: boolean;
  isActive: boolean;
  sourceKey: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MedicineImportResult {
  created: number;
  updated: number;
  skipped: number;
  errors: { index: number; message: string }[];
}

export type DoctorStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export interface DoctorAddress {
  divisionId: number | null;
  districtId: number | null;
  areaId: number | null;
  subAreaId: number | null;
  address: string | null;
  division: Ref | null;
  district: Ref | null;
  area: Ref | null;
  subArea: Ref | null;
}

/** A row of the doctor list. */
export interface DoctorListItem {
  id: number;
  accountId: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  email: string | null;
  profilePicPath: string | null;
  profilePicUrl: string | null;
  specialityIds: number[];
  degreeIds: number[];
  hospitalIds: number[];
  specialities: Ref[];
  degrees: Ref[];
  hospitals: Ref[];
  status: DoctorStatus;
  isActive: boolean;
  accountActive: boolean;
  experience: number | null;
  bmdcCode: string | null;
  bmdcExpiryDate: string | null;
  workingAt: string | null;
  consultationDurationMinutes: number;
  defaultFollowUpDays: number | null;
  fee: number;
  followupFee: number;
  commission: number | null;
  followupCommission: number;
  isVisible: boolean;
  workDays: number[] | null;
  patientCount: number;
  staffCount: number;
  chamberCount: number;
  createdAt: string;
  updatedAt: string;
}

/** One doctor, with everything. */
export interface Doctor extends DoctorListItem {
  /** What a patient types in the app to ask to join this doctor. */
  accessKey: string | null;
  signaturePath: string | null;
  signatureUrl: string | null;
  workingAtBN: string | null;
  biography: string | null;
  biographyBN: string | null;
  present: DoctorAddress;
  permanent: DoctorAddress;
}

export interface DoctorOption {
  id: number;
  name: string;
  nameBN: string | null;
  specialityName: string | null;
}

export interface DoctorPatientLink {
  linkId: number;
  patientId: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  profilePicUrl: string | null;
  division: Ref | null;
  district: Ref | null;
  linkedAt: string;
}

export interface DoctorStaff {
  id: number;
  accountId: number;
  doctorId: number;
  doctor: Ref;
  name: string;
  nameBN: string | null;
  mobile: string;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  profilePicUrl: string | null;
  signatureUrl: string | null;
  present: StaffAddress;
  permanent: StaffAddress;
  media: StaffDocument[];
  missingDocuments: DocumentType[];
}

export interface Patient {
  id: number;
  accountId: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  divisionId: number;
  districtId: number;
  division: Ref;
  district: Ref;
  address: string | null;
  addressBN: string | null;
  profilePicUrl: string | null;
  isActive: boolean;
  createdByType: ActorType;
  doctors: { doctorId: number; name: string; nameBN: string | null }[];
  createdAt: string;
  updatedAt: string;
}

export interface PatientDoctorLink {
  linkId: number;
  doctorId: number;
  name: string;
  nameBN: string | null;
  mobile: string;
  speciality: Ref | null;
  isActive: boolean;
  linkedAt: string;
}

export interface ChamberListItem {
  id: number;
  name: string | null;
  nameBN: string | null;
  chamberType: ChamberType;
  doctor: Ref;
  hospital: Ref | null;
  division: Ref | null;
  district: Ref | null;
  address: string | null;
  fee: number;
  chargesReportFee: boolean;
  feeRules: FeeRule[];
  isActive: boolean;
  openDays: number[];
}

export interface TurnAvailability {
  turnId: number;
  startTime: string;
  endTime: string;
  fee: number;
  slotDurationMinutes: number;
  capacity: number;
  booked: number;
  remaining: number;
  /** The separate report show list; null where the chamber shares one. */
  report: ListCounts | null;
}

export interface DailyDoctor {
  doctor: Ref & { speciality: Ref | null };
  offDate: {
    id: number;
    reason: string | null;
    reasonBN: string | null;
  } | null;
  chambers: {
    chamber: {
      id: number;
      name: string | null;
      nameBN: string | null;
      chamberType: ChamberType;
      hospital: Ref | null;
      address: string;
    };
    isOff: boolean;
    turns: TurnAvailability[];
  }[];
}

export interface DailySchedule {
  date: string;
  weekday: number;
  doctors: DailyDoctor[];
}

export type ClosedReason =
  "DOCTOR_OFF" | "CHAMBER_OFF" | "NO_TURNS" | "PAST" | "OUT_OF_WINDOW";

export interface AvailabilityDay {
  date: string;
  weekday: number;
  isOpen: boolean;
  closedReason: ClosedReason | null;
  turns: TurnAvailability[];
}

export interface SlotInfo {
  slotNumber: number;
  startTime: string;
  endTime: string;
  status: "FREE" | "BOOKED" | "PAST";
  appointment: {
    id: number;
    status: AppointmentStatus;
    patientName: string;
    patientMobile: string;
  } | null;
}

export interface AppointmentListItem {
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
  patient: { id: number; name: string; nameBN: string | null; mobile: string };
  doctor: Ref;
  chamber: {
    id: number;
    name: string | null;
    nameBN: string | null;
    chamberType: ChamberType;
    hospital: Ref | null;
  };
  bookedByType: ActorType;
  /** Who booked it, as recorded at the time. */
  bookedByName: string | null;
  createdAt: string;
}

export interface AppointmentDetail extends AppointmentListItem {
  chamber: AppointmentListItem["chamber"] & {
    address: string | null;
    addressBN: string | null;
  };
  patientDetails: Record<string, unknown> | null;
  durationMinutes: number;
  chamberTurn: { id: number; startTime: string; endTime: string };
  cancelledAt: string | null;
  cancelReason: string | null;
  cancelledByType: ActorType | null;
  completedAt: string | null;
  payment: PaymentView | null;
  statusLog: {
    fromStatus: AppointmentStatus | null;
    toStatus: AppointmentStatus;
    actorType: ActorType;
    actorId: number;
    actorName: string | null;
    reason: string | null;
    createdAt: string;
  }[];
}

export interface DashboardSummary {
  doctors: number;
  patients: number;
  hospitals: number;
  activeChambers: number;
  today: {
    total: number;
    pending: number;
    confirmed: number;
    inProgress: number;
    onHold: number;
    completed: number;
    cancelled: number;
    noShow: number;
  };
  next7Days: number;
  recent: AppointmentListItem[];
}

export interface PaymentGateway {
  id: number;
  name: string;
  /** Made by the server from the name; kept when renamed. */
  slug: string;
  iconPath: string | null;
  iconUrl: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  creatorName: string | null;
  updaterName: string | null;
}
