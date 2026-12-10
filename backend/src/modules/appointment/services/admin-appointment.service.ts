import { AppointmentFeeService } from './appointment-fee.service';
import { MoveQuoteQueryDto } from '../dtos/appointment-query.dto';
import { MoveQuoteDto } from '../dtos/appointment-response.dto';
import { AppointmentQuoteDto } from '../dtos/appointment-response.dto';
import { AdminFeeQuoteQueryDto } from '../dtos/appointment-query.dto';
import { OPEN_STATUSES } from '../utils/status-rules';
import { Injectable } from '@nestjs/common';
import { Paginated } from '../../shared/dto/paginated';
import type { AuthActor } from '../../auth/types/auth-actor';
import { addDays, todayDhaka } from '../../shared/utils/date';
import { DatabaseService } from '../../../database/database.service';
import { ActorType, DoctorStatus } from '../../../database/enums';
import {
  AppointmentListQueryDto,
  AvailabilityQueryDto,
  SlotsQueryDto,
} from '../dtos/appointment-query.dto';
import {
  BookAppointmentDto,
  CancelAppointmentDto,
  RescheduleAppointmentDto,
  UpdateAppointmentStatusDto,
} from '../dtos/appointment-body.dto';
import {
  AppointmentDetailDto,
  AppointmentListItemDto,
  AppointmentSummaryDto,
  AvailabilityDto,
  SlotsDto,
} from '../dtos/appointment-response.dto';
import { AppointmentAvailabilityService } from './appointment-availability.service';
import {
  AppointmentBookingService,
  BookingActor,
} from './appointment-booking.service';
import {
  AppointmentCommonService,
  toListItem,
} from './appointment-common.service';

const toActor = (actor: AuthActor): BookingActor => ({
  type: ActorType.ADMIN,
  id: actor.profileId,
});

@Injectable()
export class AdminAppointmentService {
  constructor(
    private readonly db: DatabaseService,
    private readonly availability: AppointmentAvailabilityService,
    private readonly booking: AppointmentBookingService,
    private readonly fees: AppointmentFeeService,
    private readonly common: AppointmentCommonService,
  ) {}

  list(
    query: AppointmentListQueryDto,
  ): Promise<Paginated<AppointmentListItemDto>> {
    return this.common.list(query);
  }

  async summary(): Promise<AppointmentSummaryDto> {
    const today = todayDhaka();
    const repo = this.db.appointmentRepository;
    const [
      doctors,
      patients,
      hospitals,
      activeChambers,
      todayCounts,
      next7Days,
      recent,
    ] = await Promise.all([
      this.db.doctorRepository.count({
        where: { isActive: true, status: DoctorStatus.APPROVED },
      }),
      this.db.patientRepository.count({ where: { isActive: true } }),
      this.db.hospitalRepository.count({ where: { isActive: true } }),
      this.db.chamberRepository.count({ where: { isActive: true } }),
      this.common.countsForDate(today),
      repo
        .createQueryBuilder('a')
        .where('a.appointmentDate > :today AND a.appointmentDate <= :end', {
          today,
          end: addDays(today, 7),
        })
        .andWhere('a.status IN (:...open)', { open: OPEN_STATUSES })
        .getCount(),
      this.common
        .baseQuery()
        .orderBy('a.createdAt', 'DESC')
        .addOrderBy('a.id', 'DESC')
        .take(10)
        .getMany(),
    ]);
    return {
      doctors,
      patients,
      hospitals,
      activeChambers,
      today: todayCounts,
      next7Days,
      recent: recent.map(toListItem),
    };
  }

  getAvailability(query: AvailabilityQueryDto): Promise<AvailabilityDto> {
    return this.availability.availability(query);
  }

  getSlots(query: SlotsQueryDto): Promise<SlotsDto> {
    return this.availability.slots(query.turnId, query.date, {
      visitKind: query.visitKind,
    });
  }

  get(id: number): Promise<AppointmentDetailDto> {
    return this.common.get(id, undefined, 'ADMIN');
  }

  quote(query: AdminFeeQuoteQueryDto): Promise<AppointmentQuoteDto> {
    return this.fees.quote(query);
  }

  async book(
    actor: AuthActor,
    dto: BookAppointmentDto,
  ): Promise<AppointmentDetailDto> {
    const id = await this.booking.book(toActor(actor), dto);
    return this.get(id);
  }

  rescheduleQuote(id: number, query: MoveQuoteQueryDto): Promise<MoveQuoteDto> {
    return this.booking.previewMove(id, query);
  }

  async reschedule(
    actor: AuthActor,
    id: number,
    dto: RescheduleAppointmentDto,
  ): Promise<AppointmentDetailDto> {
    await this.booking.reschedule(toActor(actor), id, dto);
    return this.get(id);
  }

  async cancel(
    actor: AuthActor,
    id: number,
    dto: CancelAppointmentDto,
  ): Promise<AppointmentDetailDto> {
    await this.booking.cancel(toActor(actor), id, dto.reason ?? null);
    return this.get(id);
  }

  async changeStatus(
    actor: AuthActor,
    id: number,
    dto: UpdateAppointmentStatusDto,
  ): Promise<AppointmentDetailDto> {
    await this.booking.changeStatus(toActor(actor), id, dto.status, {
      note: dto.note,
    });
    return this.get(id);
  }
}
