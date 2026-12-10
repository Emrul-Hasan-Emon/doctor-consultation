import { AppointmentFeeService } from './appointment-fee.service';
import { MoveQuoteQueryDto } from '../dtos/appointment-query.dto';
import { MoveQuoteDto } from '../dtos/appointment-response.dto';
import { AppointmentQuoteDto } from '../dtos/appointment-response.dto';
import { FeeQuoteQueryDto } from '../dtos/appointment-query.dto';
import { OPEN_STATUSES } from '../utils/status-rules';
import { Injectable } from '@nestjs/common';
import { Between, In, IsNull } from 'typeorm';
import type { AuthActor } from '../../auth/types/auth-actor';
import { DatabaseService } from '../../../database/database.service';
import {
  ActorType,
  AppointmentStatus,
  UserType,
} from '../../../database/enums';
import { Paginated } from '../../shared/dto/paginated';
import { addDays, todayDhaka } from '../../shared/utils/date';
import {
  CancelAppointmentDto,
  RescheduleAppointmentDto,
  UpdateAppointmentStatusDto,
} from '../dtos/appointment-body.dto';
import {
  AppointmentDetailDto,
  AppointmentListItemDto,
  AvailabilityDto,
  DoctorSummaryDto,
  SlotsDto,
} from '../dtos/appointment-response.dto';
import { SlotsQueryDto } from '../dtos/appointment-query.dto';
import {
  DoctorAppointmentListQueryDto,
  DoctorAvailabilityQueryDto,
  DoctorBookAppointmentDto,
} from '../dtos/doctor-appointment.dto';
import { AppointmentAvailabilityService } from './appointment-availability.service';
import {
  AppointmentBookingService,
  BookingActor,
} from './appointment-booking.service';
import {
  AppointmentCommonService,
  toListItem,
} from './appointment-common.service';

/** The doctor, or a member of staff acting for them. */
const toActor = (actor: AuthActor): BookingActor => ({
  type:
    actor.type === UserType.DOCTOR_STAFF
      ? ActorType.DOCTOR_STAFF
      : ActorType.DOCTOR,
  id: actor.profileId,
});

/** Every read and write here is limited to `doctorId`, taken from the token. */
@Injectable()
export class DoctorAppointmentService {
  constructor(
    private readonly db: DatabaseService,
    private readonly common: AppointmentCommonService,
    private readonly availability: AppointmentAvailabilityService,
    private readonly booking: AppointmentBookingService,
    private readonly fees: AppointmentFeeService,
  ) {}

  list(
    doctorId: number,
    { order, ...query }: DoctorAppointmentListQueryDto,
  ): Promise<Paginated<AppointmentListItemDto>> {
    return this.common.list(
      { ...query, doctorId },
      order === 'asc' ? 'ASC' : 'DESC',
    );
  }

  get(doctorId: number, id: number): Promise<AppointmentDetailDto> {
    return this.common.get(id, doctorId);
  }

  getAvailability(
    doctorId: number,
    query: DoctorAvailabilityQueryDto,
  ): Promise<AvailabilityDto> {
    return this.availability.availability({ ...query, doctorId });
  }

  quote(
    doctorId: number,
    query: FeeQuoteQueryDto,
  ): Promise<AppointmentQuoteDto> {
    return this.fees.quote({ ...query, doctorId });
  }

  async book(
    actor: AuthActor,
    doctorId: number,
    dto: DoctorBookAppointmentDto,
  ): Promise<AppointmentDetailDto> {
    const id = await this.booking.book(
      toActor(actor),
      { ...dto, doctorId },
      { restrictToDoctorId: doctorId },
    );
    return this.common.get(id, doctorId);
  }

  getSlots(doctorId: number, query: SlotsQueryDto): Promise<SlotsDto> {
    return this.availability.slots(query.turnId, query.date, {
      visitKind: query.visitKind,
      restrictToDoctorId: doctorId,
    });
  }

  rescheduleQuote(
    doctorId: number,
    id: number,
    query: MoveQuoteQueryDto,
  ): Promise<MoveQuoteDto> {
    return this.booking.previewMove(id, query, {
      restrictToDoctorId: doctorId,
    });
  }

  async reschedule(
    actor: AuthActor,
    doctorId: number,
    id: number,
    dto: RescheduleAppointmentDto,
  ): Promise<AppointmentDetailDto> {
    await this.booking.reschedule(toActor(actor), id, dto, {
      restrictToDoctorId: doctorId,
    });
    return this.common.get(id, doctorId);
  }

  async cancel(
    actor: AuthActor,
    doctorId: number,
    id: number,
    dto: CancelAppointmentDto,
  ): Promise<AppointmentDetailDto> {
    await this.booking.cancel(toActor(actor), id, dto.reason ?? null, {
      restrictToDoctorId: doctorId,
    });
    return this.common.get(id, doctorId);
  }

  async changeStatus(
    actor: AuthActor,
    doctorId: number,
    id: number,
    dto: UpdateAppointmentStatusDto,
  ): Promise<AppointmentDetailDto> {
    await this.booking.changeStatus(toActor(actor), id, dto.status, {
      restrictToDoctorId: doctorId,
      note: dto.note,
    });
    return this.common.get(id, doctorId);
  }

  async markArrival(
    actor: AuthActor,
    doctorId: number,
    id: number,
    arrived: boolean,
  ): Promise<AppointmentDetailDto> {
    await this.booking.markArrival(toActor(actor), id, arrived, {
      restrictToDoctorId: doctorId,
    });
    return this.common.get(id, doctorId);
  }

  async summary(doctorId: number): Promise<DoctorSummaryDto> {
    const today = todayDhaka();
    const repo = this.db.appointmentRepository;
    const [
      patients,
      chambers,
      staff,
      completedTotal,
      counts,
      allTime,
      next7Days,
      appointments,
      upcoming,
    ] = await Promise.all([
      this.db.doctorPatientRepository.count({
        where: {
          doctorId,
          isActive: true,
          patient: { isActive: true, deletedAt: IsNull() },
        },
      }),
      this.db.chamberRepository.count({
        where: { doctorId, isActive: true },
      }),
      this.db.doctorStaffRepository.count({
        where: { doctorId, isActive: true },
      }),
      repo.count({
        where: { doctorId, status: AppointmentStatus.COMPLETED },
      }),
      this.common.countsForDate(today, doctorId),
      this.common.countsForDate(null, doctorId),
      repo.count({
        where: {
          doctorId,
          status: In([...OPEN_STATUSES]),
          appointmentDate: Between(addDays(today, 1), addDays(today, 7)),
        },
      }),
      this.common
        .baseQuery()
        .andWhere('a.doctorId = :doctorId', { doctorId })
        .andWhere('a.appointmentDate = :today', { today })
        .orderBy('a.slotStartTime', 'ASC')
        .addOrderBy('a.id', 'ASC')
        .getMany(),
      this.common
        .baseQuery()
        .andWhere('a.doctorId = :doctorId', { doctorId })
        .andWhere('a.appointmentDate > :today', { today })
        .andWhere('a.status IN (:...open)', { open: OPEN_STATUSES })
        .orderBy('a.appointmentDate', 'ASC')
        .addOrderBy('a.slotStartTime', 'ASC')
        .addOrderBy('a.id', 'ASC')
        .take(5)
        .getMany(),
    ]);
    return {
      patients,
      chambers,
      staff,
      completedTotal,
      today: counts,
      allTime,
      next7Days,
      appointments: appointments.map(toListItem),
      upcoming: upcoming.map(toListItem),
    };
  }
}
