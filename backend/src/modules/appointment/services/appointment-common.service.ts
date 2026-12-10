import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { Paginated, paginated } from '../../shared/dto/paginated';
import { isValidDate } from '../../shared/utils/date';
import { escapeLike } from '../../shared/utils/like';
import { tryNormalizeMobile } from '../../shared/utils/mobile';
import { DatabaseService } from '../../../database/database.service';
import { Appointment } from '../../../database/entities';
import { AppointmentStatus } from '../../../database/enums';
import { AppointmentListQueryDto } from '../dtos/appointment-query.dto';
import {
  AppointmentDetailDto,
  AppointmentListItemDto,
  AppointmentTodayDto,
} from '../dtos/appointment-response.dto';
import {
  PaymentViewer,
  PaymentViewService,
} from '../../payment/services/payment-view.service';
import { normTime } from './appointment-availability.service';

/** Appointment reads shared by the role services. */
@Injectable()
export class AppointmentCommonService {
  constructor(
    private readonly db: DatabaseService,
    private readonly paymentViews: PaymentViewService,
  ) {}

  /** Appointments of one date by status, for one doctor or for everyone. */
  /** Appointments by status on one date, or on every date when none is given. */
  async countsForDate(
    date: string | null,
    doctorId?: number,
  ): Promise<AppointmentTodayDto> {
    const qb = this.db.appointmentRepository
      .createQueryBuilder('a')
      .select('a.status', 'status')
      .addSelect('COUNT(*)::int', 'count')
      .where('1 = 1')
      .groupBy('a.status');
    if (date) qb.andWhere('a.appointmentDate = :date', { date });
    if (doctorId) qb.andWhere('a.doctorId = :doctorId', { doctorId });
    const rows = await qb.getRawMany<{
      status: AppointmentStatus;
      count: number;
    }>();
    const by = (s: AppointmentStatus) =>
      Number(rows.find((r) => r.status === s)?.count ?? 0);
    const counts = {
      pending: by(AppointmentStatus.PENDING),
      confirmed: by(AppointmentStatus.CONFIRMED),
      inProgress: by(AppointmentStatus.IN_PROGRESS),
      onHold: by(AppointmentStatus.ON_HOLD),
      completed: by(AppointmentStatus.COMPLETED),
      cancelled: by(AppointmentStatus.CANCELLED),
      noShow: by(AppointmentStatus.NO_SHOW),
    };
    return {
      total: Object.values(counts).reduce((sum, n) => sum + n, 0),
      ...counts,
    };
  }

  /** Filtered list. `dateOrder` is how days are sorted; times always rise. */
  async list(
    query: AppointmentListQueryDto,
    dateOrder: 'ASC' | 'DESC' = 'DESC',
  ): Promise<Paginated<AppointmentListItemDto>> {
    for (const d of [query.from, query.to, query.date]) {
      if (d !== undefined && !isValidDate(d)) {
        throw new BadRequestException('Invalid date filter');
      }
    }
    const qb = this.baseQuery();
    if (query.date)
      qb.andWhere('a.appointmentDate = :date', { date: query.date });
    if (query.from)
      qb.andWhere('a.appointmentDate >= :from', { from: query.from });
    if (query.to) qb.andWhere('a.appointmentDate <= :to', { to: query.to });
    if (query.doctorId)
      qb.andWhere('a.doctorId = :doctorId', { doctorId: query.doctorId });
    if (query.patientId)
      qb.andWhere('a.patientId = :patientId', { patientId: query.patientId });
    if (query.chamberId)
      qb.andWhere('a.chamberId = :chamberId', { chamberId: query.chamberId });
    if (query.status)
      qb.andWhere('a.status = :status', { status: query.status });
    const search = query.search?.trim();
    if (search) {
      const mobile = tryNormalizeMobile(search);
      qb.andWhere(
        `(p.name ILIKE :q OR p.nameBN ILIKE :q OR pa.mobile ILIKE :q${mobile ? ' OR pa.mobile = :mobile' : ''})`,
        { q: `%${escapeLike(search)}%`, mobile },
      );
    }
    const [rows, total] = await qb
      .orderBy('a.appointmentDate', dateOrder)
      .addOrderBy('a.slotStartTime', 'ASC')
      .addOrderBy('a.id', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();
    return paginated(rows.map(toListItem), total, query.page, query.limit);
  }

  /**
   * Newest booking first, for endless lists: send the last id back as `cursor`.
   * Unlike pages, nothing is skipped or repeated when bookings are added.
   */
  async feed(query: {
    patientId: number;
    doctorId?: number;
    status?: AppointmentStatus;
    from?: string;
    to?: string;
    cursor?: number;
    limit: number;
  }): Promise<{ items: AppointmentListItemDto[]; nextCursor: number | null }> {
    for (const d of [query.from, query.to]) {
      if (d !== undefined && !isValidDate(d)) {
        throw new BadRequestException('Invalid date filter');
      }
    }
    const qb = this.baseQuery().andWhere('a.patientId = :patientId', {
      patientId: query.patientId,
    });
    if (query.doctorId)
      qb.andWhere('a.doctorId = :doctorId', { doctorId: query.doctorId });
    if (query.status)
      qb.andWhere('a.status = :status', { status: query.status });
    if (query.from)
      qb.andWhere('a.appointmentDate >= :from', { from: query.from });
    if (query.to) qb.andWhere('a.appointmentDate <= :to', { to: query.to });
    if (query.cursor) qb.andWhere('a.id < :cursor', { cursor: query.cursor });
    const rows = await qb
      .orderBy('a.id', 'DESC')
      .take(query.limit + 1)
      .getMany();
    const more = rows.length > query.limit;
    const page = more ? rows.slice(0, query.limit) : rows;
    return {
      items: page.map(toListItem),
      nextCursor: more ? page[page.length - 1].id : null,
    };
  }

  /** One appointment; with `doctorId`, only if it is that doctor's. */
  async get(
    id: number,
    doctorId?: number,
    viewer: PaymentViewer = 'DOCTOR',
  ): Promise<AppointmentDetailDto> {
    const qb = this.baseQuery().andWhere('a.id = :id', { id });
    if (doctorId) qb.andWhere('a.doctorId = :doctorId', { doctorId });
    const a = await qb.getOne();
    if (!a) throw new NotFoundException('Appointment not found');
    const [turn, logs] = await Promise.all([
      this.db.chamberTurnRepository.findOne({
        select: { id: true, startTime: true, endTime: true },
        where: { id: a.chamberTurnId },
      }),
      this.db.appointmentStatusLogRepository.find({
        where: { appointmentId: id },
        order: { createdAt: 'ASC', id: 'ASC' },
      }),
    ]);
    const item = toListItem(a);
    const payment = await this.paymentViews.forAppointment(a, viewer);
    return {
      ...item,
      chamber: {
        ...item.chamber,
        address: a.chamber.address,
        addressBN: a.chamber.addressBN,
      },
      patientDetails: a.patientDetails,
      durationMinutes: a.durationMinutes,
      chamberTurn: {
        id: a.chamberTurnId,
        startTime: normTime(turn?.startTime ?? a.slotStartTime),
        endTime: normTime(turn?.endTime ?? a.slotEndTime),
      },
      cancelledAt: a.cancelledAt,
      cancelReason: a.cancelReason,
      cancelledByType: a.cancelledByType,
      completedAt: a.completedAt,
      payment,
      statusLog: logs.map((l) => ({
        fromStatus: l.fromStatus,
        toStatus: l.toStatus,
        actorType: l.actorType,
        actorId: l.actorId,
        actorName: l.creatorName,
        reason: l.reason,
        createdAt: l.createdAt,
      })),
    };
  }

  baseQuery(): SelectQueryBuilder<Appointment> {
    return this.db.appointmentRepository
      .createQueryBuilder('a')
      .withDeleted()
      .innerJoin('a.patient', 'p')
      .innerJoin('p.account', 'pa')
      .innerJoin('a.doctor', 'd')
      .innerJoin('a.chamber', 'c')
      .leftJoin('c.hospital', 'h')
      .select([
        'a',
        'p.id',
        'p.name',
        'p.nameBN',
        'pa.id',
        'pa.mobile',
        'd.id',
        'd.name',
        'd.nameBN',
        'd.profilePicUrl',
        'c.id',
        'c.name',
        'c.nameBN',
        'c.chamberType',
        'c.address',
        'c.addressBN',
        'h.id',
        'h.name',
        'h.nameBN',
      ]);
  }
}

export function toListItem(a: Appointment): AppointmentListItemDto {
  return {
    id: a.id,
    appointmentDate: a.appointmentDate,
    slotNumber: a.slotNumber,
    reportSerial: a.reportSerial,
    slotStartTime: normTime(a.slotStartTime),
    slotEndTime: normTime(a.slotEndTime),
    status: a.status,
    category: a.category,
    fee: a.fee,
    visitKind: a.visitKind,
    feeWindow:
      a.feeWindowValue && a.feeWindowUnit
        ? { value: a.feeWindowValue, unit: a.feeWindowUnit }
        : null,
    referenceAppointmentId: a.referenceAppointmentId,
    patient: {
      id: a.patient.id,
      name: a.patient.name,
      nameBN: a.patient.nameBN,
      mobile: a.patient.account.mobile,
    },
    doctor: {
      id: a.doctor.id,
      name: a.doctor.name,
      nameBN: a.doctor.nameBN,
      profilePicUrl: a.doctor.profilePicUrl,
    },
    chamber: {
      id: a.chamber.id,
      name: a.chamber.name ?? '',
      nameBN: a.chamber.nameBN,
      chamberType: a.chamber.chamberType,
      hospital: a.chamber.hospital
        ? {
            id: a.chamber.hospital.id,
            name: a.chamber.hospital.name,
            nameBN: a.chamber.hospital.nameBN,
          }
        : null,
    },
    bookedByType: a.bookedByType,
    bookedByName: a.creatorName,
    paymentStatus: a.paymentStatus,
    arrivedAt: a.arrivedAt,
    createdAt: a.createdAt,
  };
}
