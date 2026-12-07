import { BadRequestException, Injectable } from '@nestjs/common';
import { Brackets } from 'typeorm';
import type { AuthActor } from '../../auth/types/auth-actor';
import { listCounts } from '../../appointment/utils/availability';
import {
  isValidDate,
  nowMinutesDhaka,
  todayDhaka,
  weekdayOf,
} from '../../shared/utils/date';
import { refLookup } from '../../shared/utils/id-list';
import { escapeLike } from '../../shared/utils/like';
import { DatabaseService } from '../../../database/database.service';
import { Speciality } from '../../../database/entities';
import {
  AppointmentStatus,
  DoctorStatus,
  ReportSerialMode,
} from '../../../database/enums';
import { CreateOffDateDto } from '../dtos/create-off-date.dto';
import {
  CreatedOffDateDto,
  DailyChamberDto,
  DailyDoctorDto,
  DailyScheduleDto,
  DoctorScheduleOverviewDto,
  OffDateDto,
} from '../dtos/schedule-response.dto';
import {
  DailyScheduleQueryDto,
  OffDateQueryDto,
} from '../dtos/schedule-query.dto';
import { ScheduleCommonService, toOffDate } from './schedule-common.service';

@Injectable()
export class AdminScheduleService {
  constructor(
    private readonly db: DatabaseService,
    private readonly common: ScheduleCommonService,
  ) {}

  async daily(query: DailyScheduleQueryDto): Promise<DailyScheduleDto> {
    if (!isValidDate(query.date)) {
      throw new BadRequestException('date must be a valid YYYY-MM-DD date');
    }
    const weekday = weekdayOf(query.date);

    const dayQb = this.db.chamberDayRepository
      .createQueryBuilder('day')
      .innerJoinAndSelect('day.chamber', 'c')
      .innerJoinAndSelect('c.doctor', 'd')
      .leftJoinAndSelect('c.hospital', 'h')
      .leftJoinAndSelect('day.turns', 't', 't.isActive = true')
      .where('day.weekday = :weekday', { weekday })
      .andWhere('c.isActive = true')
      .andWhere('d.isActive = true AND d.status = :approved', {
        approved: DoctorStatus.APPROVED,
      })
      .andWhere('(day.isOff = true OR t.id IS NOT NULL)');
    const offQb = this.db.doctorOffDateRepository
      .createQueryBuilder('o')
      .innerJoinAndSelect('o.doctor', 'd')
      .where('o.date = :date', { date: query.date })
      .andWhere('d.isActive = true AND d.status = :approved', {
        approved: DoctorStatus.APPROVED,
      });
    for (const qb of [dayQb, offQb]) {
      if (query.doctorId) qb.andWhere('d.id = :doctorId', query);
      if (query.specialityId) {
        qb.andWhere('d.specialityIds @> ARRAY[:specialityId]::int[]', query);
      }
      if (query.search) {
        qb.andWhere(
          new Brackets((w) =>
            w.where('d.name ILIKE :search').orWhere('d.nameBN ILIKE :search'),
          ),
        ).setParameter('search', `%${escapeLike(query.search)}%`);
      }
    }
    const [days, offDates] = await Promise.all([
      dayQb.orderBy('c.id', 'ASC').addOrderBy('t.startTime', 'ASC').getMany(),
      offQb.getMany(),
    ]);

    const turnIds = days.flatMap((d) => d.turns.map((t) => t.id));
    const bookedRows = turnIds.length
      ? await this.db.appointmentRepository
          .createQueryBuilder('a')
          .select('a.chamberTurnId', 'turnId')
          .addSelect('a.reportSerial', 'reportSerial')
          .addSelect('array_agg(a.slotNumber)', 'slots')
          .where('a.appointmentDate = :date', { date: query.date })
          .andWhere('a.status <> :cancelled', {
            cancelled: AppointmentStatus.CANCELLED,
          })
          .andWhere('a.chamberTurnId IN (:...turnIds)', { turnIds })
          .groupBy('a.chamberTurnId')
          .addGroupBy('a.reportSerial')
          .getRawMany<{
            turnId: number;
            reportSerial: boolean;
            slots: number[];
          }>()
      : [];
    const booked = new Map(
      bookedRows.map((r) => [
        `${r.turnId}|${r.reportSerial}`,
        new Set(r.slots),
      ]),
    );
    const today = todayDhaka();
    const nowMinutes = nowMinutesDhaka();

    const specialities = await refLookup(
      this.db.manager,
      Speciality,
      [
        ...days.map((d) => d.chamber.doctor),
        ...offDates.map((o) => o.doctor),
      ].flatMap((d) => d.specialityIds.slice(0, 1)),
    );
    const doctors = new Map<number, DailyDoctorDto>();
    const ensure = (d: {
      id: number;
      name: string;
      nameBN: string | null;
      specialityIds: number[];
    }): DailyDoctorDto => {
      let entry = doctors.get(d.id);
      if (!entry) {
        entry = {
          doctor: {
            id: d.id,
            name: d.name,
            nameBN: d.nameBN,
            // The primary speciality.
            speciality: specialities(d.specialityIds)[0] ?? null,
          },
          offDate: null,
          chambers: [],
        };
        doctors.set(d.id, entry);
      }
      return entry;
    };

    const withTurns = new Set<number>();
    for (const day of days) {
      const c = day.chamber;
      const separate = c.reportSerialMode === ReportSerialMode.SEPARATE;
      const turns = day.turns.map((t) => {
        const counts = (reportSerial: boolean) =>
          listCounts(
            t,
            reportSerial,
            booked.get(`${t.id}|${reportSerial}`),
            query.date,
            today,
            nowMinutes,
          );
        return {
          turnId: t.id,
          startTime: t.startTime,
          endTime: t.endTime,
          fee: c.fee,
          slotDurationMinutes: t.slotDurationMinutes,
          ...counts(false),
          report: separate ? counts(true) : null,
        };
      });
      if (turns.length > 0) withTurns.add(c.doctorId);
      const entry: DailyChamberDto = {
        chamber: {
          id: c.id,
          name: c.name,
          nameBN: c.nameBN,
          chamberType: c.chamberType,
          hospital: c.hospital
            ? {
                id: c.hospital.id,
                name: c.hospital.name,
                nameBN: c.hospital.nameBN,
              }
            : null,
          address: c.address,
        },
        isOff: day.isOff,
        turns,
      };
      ensure(c.doctor).chambers.push(entry);
    }
    for (const id of [...doctors.keys()]) {
      if (!withTurns.has(id)) doctors.delete(id);
    }
    for (const o of offDates) {
      ensure(o.doctor).offDate = {
        id: o.id,
        reason: o.reason,
        reasonBN: o.reasonBN,
      };
    }
    const sorted = [...doctors.values()].sort(
      (a, b) =>
        a.doctor.name.localeCompare(b.doctor.name) || a.doctor.id - b.doctor.id,
    );
    return { date: query.date, weekday, doctors: sorted };
  }

  doctorOverview(doctorId: number): Promise<DoctorScheduleOverviewDto> {
    return this.common.doctorOverview(doctorId);
  }

  async listOffDates(
    doctorId: number,
    query: OffDateQueryDto,
  ): Promise<OffDateDto[]> {
    for (const [key, value] of [
      ['from', query.from],
      ['to', query.to],
    ] as const) {
      if (value && !isValidDate(value)) {
        throw new BadRequestException(`${key} must be a valid YYYY-MM-DD date`);
      }
    }
    await this.common.getDoctor(doctorId);
    const qb = this.db.doctorOffDateRepository
      .createQueryBuilder('o')
      .where('o.doctorId = :doctorId', { doctorId });
    if (query.from) qb.andWhere('o.date >= :from', { from: query.from });
    if (query.to) qb.andWhere('o.date <= :to', { to: query.to });
    const rows = await qb.orderBy('o.date', 'ASC').getMany();
    return rows.map(toOffDate);
  }

  createOffDate(
    actor: AuthActor,
    doctorId: number,
    dto: CreateOffDateDto,
  ): Promise<CreatedOffDateDto> {
    return this.common.createOffDate(actor, doctorId, dto);
  }

  removeOffDate(actor: AuthActor, doctorId: number, id: number): Promise<void> {
    return this.common.removeOffDate(actor, doctorId, id);
  }
}
