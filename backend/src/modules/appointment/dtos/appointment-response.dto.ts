import { ApiProperty } from '@nestjs/swagger';
import { PageMeta } from '../../shared/dto/paginated';
import { PaymentViewDto } from '../../payment/dtos/payment.dto';
import {
  ActorType,
  AppointmentCategory,
  AppointmentStatus,
  ChamberType,
  PaymentStatus,
  VisitKind,
  WindowUnit,
} from '../../../database/enums';

export class RefDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true, type: String }) nameBN: string | null;
}

export class AppointmentPatientDto extends RefDto {
  @ApiProperty() mobile: string;
}

export class AppointmentDoctorDto extends RefDto {
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
}

export class AppointmentChamberDto extends RefDto {
  @ApiProperty({ enum: ChamberType }) chamberType: ChamberType;
  @ApiProperty({ type: RefDto, nullable: true }) hospital: RefDto | null;
}

export class FeeWindowDto {
  @ApiProperty() value: number;
  @ApiProperty({ enum: WindowUnit }) unit: WindowUnit;
}

export class VisitQuoteDto {
  @ApiProperty() allowed: boolean;
  @ApiProperty({ type: Number, nullable: true }) fee: number | null;
  @ApiProperty({
    type: FeeWindowDto,
    nullable: true,
    description: 'The time frame that sets the fee; null: standard or free',
  })
  window: FeeWindowDto | null;
  @ApiProperty({ type: String, nullable: true, description: 'Why not allowed' })
  reason: string | null;
}

export class LastConsultationDto {
  @ApiProperty() appointmentId: number;
  @ApiProperty({ example: '2026-10-01' }) date: string;
}

export class AppointmentQuoteDto {
  @ApiProperty() date: string;
  @ApiProperty() standardFee: number;
  @ApiProperty({
    type: LastConsultationDto,
    nullable: true,
    description: 'Last completed consultation in this chamber',
  })
  lastConsultation: LastConsultationDto | null;
  @ApiProperty({ type: VisitQuoteDto }) consultation: VisitQuoteDto;
  @ApiProperty({ type: VisitQuoteDto }) report: VisitQuoteDto;
}

export class MoveQuoteDto {
  @ApiProperty() allowed: boolean;
  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'The fee the appointment would have after the move',
  })
  fee: number | null;
  @ApiProperty({ type: String, nullable: true, description: 'Why not allowed' })
  reason: string | null;
}

export class AppointmentListItemDto {
  @ApiProperty() id: number;
  @ApiProperty({ example: '2026-10-08' }) appointmentDate: string;
  @ApiProperty() slotNumber: number;
  @ApiProperty({ description: 'The serial is in the report show list' })
  reportSerial: boolean;
  @ApiProperty({ example: '10:00:00' }) slotStartTime: string;
  @ApiProperty({ example: '10:15:00' }) slotEndTime: string;
  @ApiProperty({ enum: AppointmentStatus }) status: AppointmentStatus;
  @ApiProperty({ enum: AppointmentCategory }) category: AppointmentCategory;
  @ApiProperty() fee: number;
  @ApiProperty({ enum: VisitKind }) visitKind: VisitKind;
  @ApiProperty({ type: FeeWindowDto, nullable: true })
  feeWindow: FeeWindowDto | null;
  @ApiProperty({ type: Number, nullable: true })
  referenceAppointmentId: number | null;
  @ApiProperty({ type: AppointmentPatientDto }) patient: AppointmentPatientDto;
  @ApiProperty({ type: AppointmentDoctorDto }) doctor: AppointmentDoctorDto;
  @ApiProperty({ type: AppointmentChamberDto })
  chamber: AppointmentChamberDto;
  @ApiProperty({ enum: ActorType }) bookedByType: ActorType;
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Name of whoever booked it, as recorded at the time',
  })
  bookedByName: string | null;
  @ApiProperty({ enum: PaymentStatus })
  paymentStatus: PaymentStatus;
  @ApiProperty({
    type: Date,
    nullable: true,
    description: 'When the patient was noted as arrived, for the day queue',
  })
  arrivedAt: Date | null;
  @ApiProperty() createdAt: Date;
}

export class AppointmentListPageDto {
  @ApiProperty({ type: [AppointmentListItemDto] })
  items: AppointmentListItemDto[];
  @ApiProperty({ type: PageMeta }) meta: PageMeta;
}

export class AppointmentPatientDetailsDto {
  @ApiProperty() fullName: string;
  @ApiProperty({ required: false }) mobile?: string;
  @ApiProperty({ required: false }) gender?: string;
  @ApiProperty({ required: false }) age?: number;
  @ApiProperty({ required: false }) weight?: number;
  @ApiProperty({ required: false }) height?: number;
}

export class AppointmentTurnRefDto {
  @ApiProperty() id: number;
  @ApiProperty({ example: '10:00:00' }) startTime: string;
  @ApiProperty({ example: '12:00:00' }) endTime: string;
}

export class AppointmentStatusLogDto {
  @ApiProperty({ enum: AppointmentStatus, nullable: true })
  fromStatus: AppointmentStatus | null;
  @ApiProperty({ enum: AppointmentStatus }) toStatus: AppointmentStatus;
  @ApiProperty({ enum: ActorType }) actorType: ActorType;
  @ApiProperty() actorId: number;
  @ApiProperty({
    nullable: true,
    type: String,
    description: 'Who made the change',
  })
  actorName: string | null;
  @ApiProperty({ nullable: true, type: String }) reason: string | null;
  @ApiProperty() createdAt: Date;
}

export class AppointmentDetailChamberDto extends AppointmentChamberDto {
  @ApiProperty({ type: String, nullable: true }) address: string | null;
  @ApiProperty({ nullable: true, type: String }) addressBN: string | null;
}

export class AppointmentDetailDto extends AppointmentListItemDto {
  @ApiProperty({ type: AppointmentDetailChamberDto })
  declare chamber: AppointmentDetailChamberDto;
  @ApiProperty({ type: AppointmentPatientDetailsDto, nullable: true })
  patientDetails: AppointmentPatientDetailsDto | null;
  @ApiProperty() durationMinutes: number;
  @ApiProperty({ type: AppointmentTurnRefDto })
  chamberTurn: AppointmentTurnRefDto;
  @ApiProperty({ nullable: true, type: Date }) cancelledAt: Date | null;
  @ApiProperty({ nullable: true, type: String }) cancelReason: string | null;
  @ApiProperty({ enum: ActorType, nullable: true })
  cancelledByType: ActorType | null;
  @ApiProperty({ nullable: true, type: Date }) completedAt: Date | null;
  @ApiProperty({ type: [AppointmentStatusLogDto] })
  statusLog: AppointmentStatusLogDto[];
  @ApiProperty({
    type: PaymentViewDto,
    nullable: true,
    description: 'The payment of this appointment, with its history',
  })
  payment: PaymentViewDto | null;
}

export class AppointmentTodayDto {
  @ApiProperty() total: number;
  @ApiProperty() pending: number;
  @ApiProperty() confirmed: number;
  @ApiProperty() inProgress: number;
  @ApiProperty() onHold: number;
  @ApiProperty() completed: number;
  @ApiProperty() cancelled: number;
  @ApiProperty() noShow: number;
}

export class AppointmentSummaryDto {
  @ApiProperty() doctors: number;
  @ApiProperty() patients: number;
  @ApiProperty() hospitals: number;
  @ApiProperty() activeChambers: number;
  @ApiProperty({ type: AppointmentTodayDto }) today: AppointmentTodayDto;
  @ApiProperty({
    description: 'Pending and confirmed appointments from tomorrow to +7 days',
  })
  next7Days: number;
  @ApiProperty({ type: [AppointmentListItemDto] })
  recent: AppointmentListItemDto[];
}

/** The doctor dashboard: only the signed in doctor's own numbers. */
export class DoctorSummaryDto {
  @ApiProperty() patients: number;
  @ApiProperty({ description: 'Active chambers, online included' })
  chambers: number;
  @ApiProperty({ description: 'Active staff accounts of the doctor' })
  staff: number;
  @ApiProperty() completedTotal: number;
  @ApiProperty({ type: AppointmentTodayDto }) today: AppointmentTodayDto;
  @ApiProperty({
    type: AppointmentTodayDto,
    description: 'Appointments of all dates, by status',
  })
  allTime: AppointmentTodayDto;
  @ApiProperty({
    description: 'Pending and confirmed appointments from tomorrow to +7 days',
  })
  next7Days: number;
  @ApiProperty({
    type: [AppointmentListItemDto],
    description: "Today's appointments in time order",
  })
  appointments: AppointmentListItemDto[];
  @ApiProperty({
    type: [AppointmentListItemDto],
    description: 'The next five pending or confirmed appointments after today',
  })
  upcoming: AppointmentListItemDto[];
}

export class ListCountsDto {
  @ApiProperty() capacity: number;
  @ApiProperty() booked: number;
  @ApiProperty() remaining: number;
}

export class AvailabilityTurnDto {
  @ApiProperty() turnId: number;
  @ApiProperty({ example: '10:00:00' }) startTime: string;
  @ApiProperty({ example: '12:00:00' }) endTime: string;
  @ApiProperty() fee: number;
  @ApiProperty() slotDurationMinutes: number;
  @ApiProperty() capacity: number;
  @ApiProperty() booked: number;
  @ApiProperty() remaining: number;
  @ApiProperty({
    type: ListCountsDto,
    nullable: true,
    description: 'The separate report show list; null: one shared list',
  })
  report: ListCountsDto | null;
}

export class AvailabilityDayDto {
  @ApiProperty({ example: '2026-10-08' }) date: string;
  @ApiProperty({ description: '0=Saturday ... 6=Friday' }) weekday: number;
  @ApiProperty() isOpen: boolean;
  @ApiProperty({
    nullable: true,
    type: String,
    enum: [
      'DOCTOR_OFF',
      'CHAMBER_OFF',
      'NO_TURNS',
      'PAST',
      'OUT_OF_WINDOW',
      null,
    ],
  })
  closedReason: string | null;
  @ApiProperty({ type: [AvailabilityTurnDto] }) turns: AvailabilityTurnDto[];
}

export class AvailabilityDto {
  @ApiProperty({ type: [AvailabilityDayDto] }) days: AvailabilityDayDto[];
}

export class SlotAppointmentDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: AppointmentStatus }) status: AppointmentStatus;
  @ApiProperty() patientName: string;
  @ApiProperty({ nullable: true, type: String }) patientMobile: string | null;
}

export class SlotDto {
  @ApiProperty() slotNumber: number;
  @ApiProperty({ example: '10:00:00' }) startTime: string;
  @ApiProperty({ example: '10:15:00' }) endTime: string;
  @ApiProperty({ enum: ['FREE', 'BOOKED', 'PAST'] }) status: string;
  @ApiProperty({ type: SlotAppointmentDto, nullable: true })
  appointment: SlotAppointmentDto | null;
}

export class SlotsDto {
  @ApiProperty() turnId: number;
  @ApiProperty({ example: '2026-10-08' }) date: string;
  @ApiProperty({ description: 'These are the report show list' })
  reportSerial: boolean;
  @ApiProperty({ type: [SlotDto] }) slots: SlotDto[];
}
