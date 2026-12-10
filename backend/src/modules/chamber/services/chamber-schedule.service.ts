import { toFeeRules } from '../utils/fee-plan';
import { LIVE_STATUSES } from '../../appointment/utils/status-rules';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager, In, MoreThanOrEqual } from 'typeorm';
import { todayDhaka } from '../../shared/utils/date';
import { DatabaseService } from '../../../database/database.service';
import {
  Appointment,
  Chamber,
  ChamberDay,
  ChamberFeeRule,
  ChamberTurn,
  District,
  Doctor,
  Hospital,
} from '../../../database/entities';
import { ChamberType } from '../../../database/enums';
import { slotCapacity, turnList } from '../../schedule/utils/slots';
import {
  ChamberDayDto,
  ChamberResourceDto,
} from '../dtos/chamber-response.dto';
import {
  ExistingTurn,
  InputDay,
  normalizeDays,
  planScheduleChange,
  TurnUsage,
} from '../utils/schedule-plan';
import { findClashes, WeeklyTurn } from '../utils/overlap';
import { toRef } from '../../shared/dto/ref.dto';

export interface ChamberInfo {
  chamberType: ChamberType;
  hospitalId: number | null;
  divisionId: number | null;
  districtId: number | null;
  address: string | null;
}

/** First key of the per-doctor advisory lock (any fixed number). */
const SCHEDULE_LOCK = 7301;

/** Chamber validation and schedule replacement, shared by every actor. */
@Injectable()
export class ChamberScheduleService {
  constructor(private readonly db: DatabaseService) {}

  async getActiveDoctor(
    manager: EntityManager,
    doctorId: number,
  ): Promise<Doctor> {
    const doctor = await manager.getRepository(Doctor).findOneBy({
      id: doctorId,
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    if (!doctor.isActive) {
      throw new BadRequestException('Doctor is not active');
    }
    return doctor;
  }

  /** Type/hospital pairing, active hospital, district inside division. */
  async assertChamberInfo(
    manager: EntityManager,
    info: ChamberInfo,
    checkHospitalActive = true,
  ): Promise<void> {
    if (info.chamberType === ChamberType.HOSPITAL) {
      if (info.hospitalId === null) {
        throw new BadRequestException(
          'hospitalId is required for a HOSPITAL chamber',
        );
      }
      if (checkHospitalActive) {
        const hospital = await manager
          .getRepository(Hospital)
          .findOneBy({ id: info.hospitalId });
        if (!hospital) throw new NotFoundException('Hospital not found');
        if (!hospital.isActive) {
          throw new BadRequestException('Hospital is not active');
        }
      }
    } else if (info.hospitalId !== null) {
      throw new BadRequestException(
        'hospitalId is not allowed for a SELF chamber',
      );
    }
    // An online chamber has no place to check.
    if (info.chamberType === ChamberType.ONLINE) return;
    if (!info.divisionId || !info.districtId || !info.address?.trim()) {
      throw new BadRequestException(
        'Division, district and address are required',
      );
    }
    const district = await manager
      .getRepository(District)
      .findOneBy({ id: info.districtId });
    if (!district) throw new NotFoundException('District not found');
    if (district.divisionId !== info.divisionId) {
      throw new BadRequestException('District does not belong to the division');
    }
  }

  async lockChamber(manager: EntityManager, id: number): Promise<Chamber> {
    const found = await manager.getRepository(Chamber).findOneBy({ id });
    if (!found) throw new NotFoundException('Chamber not found');
    await this.lockDoctorSchedule(manager, found.doctorId);
    const chamber = await manager.getRepository(Chamber).findOne({
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!chamber) throw new NotFoundException('Chamber not found');
    return chamber;
  }

  /**
   * One schedule change per doctor at a time, so two chambers saved together
   * cannot both pass the overlap check. An advisory lock, so bookings (which
   * lock rows) are unaffected.
   */
  async lockDoctorSchedule(
    manager: EntityManager,
    doctorId: number,
  ): Promise<void> {
    await manager.query('SELECT pg_advisory_xact_lock($1, $2)', [
      SCHEDULE_LOCK,
      doctorId,
    ]);
  }

  /** A doctor is in one place at a time: chambers and online alike. */
  async assertNoOverlap(
    manager: EntityManager,
    chamberId: number,
    doctorId: number,
  ): Promise<void> {
    const rows: WeeklyTurn[] = await manager.query(
      `SELECT c."id" AS "chamberId", c."chamberType", c."name" AS "chamberName",
              d."weekday", t."startTime", t."endTime"
         FROM "chamber" c
         JOIN "chamber_day" d ON d."chamberId" = c."id"
         JOIN "chamber_turn" t ON t."chamberDayId" = d."id"
        WHERE c."doctorId" = $1 AND c."isActive" AND c."deletedAt" IS NULL
          AND NOT d."isOff" AND t."isActive"`,
      [doctorId],
    );
    const clashes = findClashes(rows, chamberId);
    if (clashes.length) throw new ConflictException(clashes.join('; '));
  }

  countFutureScheduled(
    manager: EntityManager,
    chamberId: number,
  ): Promise<number> {
    return manager.getRepository(Appointment).count({
      where: {
        chamberId,
        status: In([...LIVE_STATUSES]),
        appointmentDate: MoreThanOrEqual(todayDhaka()),
      },
    });
  }

  /** Upcoming appointments holding a serial in a separate report show list. */
  countFutureReportSerials(
    manager: EntityManager,
    chamberId: number,
  ): Promise<number> {
    return manager.getRepository(Appointment).count({
      where: {
        chamberId,
        reportSerial: true,
        status: In([...LIVE_STATUSES]),
        appointmentDate: MoreThanOrEqual(todayDhaka()),
      },
    });
  }

  /**
   * Replaces the whole schedule of a chamber inside the caller's transaction.
   * Locks the chamber and its turns so concurrent edits and bookings serialize.
   */
  async replaceSchedule(
    manager: EntityManager,
    chamberId: number,
    days: InputDay[],
  ): Promise<void> {
    const chamber = await this.lockChamber(manager, chamberId);
    const doctor = await manager
      .getRepository(Doctor)
      .findOneByOrFail({ id: chamber.doctorId });

    const normalized = normalizeDays(days, doctor.consultationDurationMinutes);
    if (normalized.errors.length > 0) {
      throw new BadRequestException(normalized.errors);
    }

    const dayRepo = manager.getRepository(ChamberDay);
    const turnRepo = manager.getRepository(ChamberTurn);
    const dayRows = await dayRepo.find({ where: { chamberId } });
    const weekdayOfDay = new Map(dayRows.map((d) => [d.id, d.weekday]));
    const turnRows = dayRows.length
      ? await turnRepo.find({
          where: { chamberDayId: In(dayRows.map((d) => d.id)) },
          lock: { mode: 'pessimistic_write' },
        })
      : [];
    const existing: ExistingTurn[] = turnRows.map((t) => ({
      id: t.id,
      weekday: weekdayOfDay.get(t.chamberDayId) ?? 0,
      startTime: t.startTime,
      endTime: t.endTime,
      slotDurationMinutes: t.slotDurationMinutes,
      maxPatients: t.maxPatients,
      maxReportPatients: t.maxReportPatients,
      isActive: t.isActive,
    }));

    const usage = await this.loadUsage(manager, chamberId);
    const plan = planScheduleChange(
      existing,
      dayRows.map((d) => d.weekday),
      normalized.days,
      usage,
    );
    if (plan.invalid.length > 0) throw new BadRequestException(plan.invalid);
    if (plan.conflicts.length > 0) {
      throw new ConflictException(plan.conflicts.join('; '));
    }

    const dayIdByWeekday = new Map(dayRows.map((d) => [d.weekday, d.id]));
    for (const state of plan.dayStates) {
      const row = dayRows.find((d) => Number(d.weekday) === state.weekday);
      if (row) {
        if (row.isOff !== state.isOff) {
          await dayRepo.update(row.id, { isOff: state.isOff });
        }
      } else {
        const created = await dayRepo.save(
          dayRepo.create({
            chamberId,
            weekday: state.weekday,
            isOff: state.isOff,
          }),
        );
        dayIdByWeekday.set(state.weekday, created.id);
      }
    }

    if (plan.deleteTurnIds.length > 0) {
      await turnRepo.delete({ id: In(plan.deleteTurnIds) });
    }
    if (plan.deactivateTurnIds.length > 0) {
      await turnRepo.update(
        { id: In(plan.deactivateTurnIds) },
        { isActive: false },
      );
    }
    for (const u of plan.updateTurns) {
      await turnRepo.update(u.id, {
        chamberDayId: dayIdByWeekday.get(u.weekday),
        startTime: u.turn.startTime,
        endTime: u.turn.endTime,
        slotDurationMinutes: u.turn.slotDurationMinutes,
        maxPatients: u.turn.maxPatients,
        maxReportPatients: u.turn.maxReportPatients,
        isActive: u.turn.isActive,
        sortOrder: u.sortOrder,
      });
    }
    for (const c of plan.createTurns) {
      const chamberDayId = dayIdByWeekday.get(c.weekday);
      if (chamberDayId === undefined) continue;
      await turnRepo.save(
        turnRepo.create({
          chamberDayId,
          startTime: c.turn.startTime,
          endTime: c.turn.endTime,
          slotDurationMinutes: c.turn.slotDurationMinutes,
          maxPatients: c.turn.maxPatients,
          maxReportPatients: c.turn.maxReportPatients ?? null,
          isActive: c.turn.isActive,
          sortOrder: c.sortOrder,
        }),
      );
    }
    if (chamber.isActive) {
      await this.assertNoOverlap(manager, chamberId, chamber.doctorId);
    }
  }

  private async loadUsage(
    manager: EntityManager,
    chamberId: number,
  ): Promise<Map<number, TurnUsage>> {
    const rows = await manager
      .getRepository(Appointment)
      .createQueryBuilder('a')
      .select('a.chamberTurnId', 'turnId')
      .addSelect(
        `COUNT(*) FILTER (WHERE a.status IN (:...live) AND a.appointmentDate >= :today)`,
        'scheduledCount',
      )
      .addSelect(
        `COALESCE(MAX(a.slotNumber) FILTER (WHERE a.status IN (:...live) AND a.appointmentDate >= :today AND NOT a.reportSerial), 0)`,
        'maxSlot',
      )
      .addSelect(
        `COALESCE(MAX(a.slotNumber) FILTER (WHERE a.status IN (:...live) AND a.appointmentDate >= :today AND a.reportSerial), 0)`,
        'maxReportSlot',
      )
      .where('a.chamberId = :chamberId', { chamberId })
      .setParameters({
        live: LIVE_STATUSES,
        today: todayDhaka(),
      })
      .groupBy('a.chamberTurnId')
      .getRawMany<{
        turnId: number;
        scheduledCount: string;
        maxSlot: string;
        maxReportSlot: string;
      }>();
    return new Map(
      rows.map((r) => [
        Number(r.turnId),
        {
          scheduledCount: Number(r.scheduledCount),
          maxScheduledSlot: Number(r.maxSlot),
          maxScheduledReportSlot: Number(r.maxReportSlot),
          hasAnyAppointment: true,
        },
      ]),
    );
  }

  async getResource(
    id: number,
    manager?: EntityManager,
  ): Promise<ChamberResourceDto> {
    const [resource] = await this.getResources({ id }, manager);
    if (!resource) throw new NotFoundException('Chamber not found');
    return resource;
  }

  async getResources(
    where: { id?: number; doctorId?: number },
    manager?: EntityManager,
  ): Promise<ChamberResourceDto[]> {
    const m = manager ?? this.db.manager;
    const chambers = await m.getRepository(Chamber).find({
      where,
      relations: {
        doctor: true,
        hospital: true,
        division: true,
        district: true,
      },
      order: { id: 'ASC' },
    });
    if (chambers.length === 0) return [];
    const feeRules = await m.getRepository(ChamberFeeRule).find({
      where: { chamberId: In(chambers.map((c) => c.id)) },
    });
    const dayRows = await m.getRepository(ChamberDay).find({
      where: { chamberId: In(chambers.map((c) => c.id)) },
    });
    const turnRows = dayRows.length
      ? await m.getRepository(ChamberTurn).find({
          where: { chamberDayId: In(dayRows.map((d) => d.id)) },
          order: { sortOrder: 'ASC', startTime: 'ASC', id: 'ASC' },
        })
      : [];
    return chambers.map((c) => {
      const days: ChamberDayDto[] = Array.from({ length: 7 }, (_, weekday) => {
        const row = dayRows.find(
          (d) => d.chamberId === c.id && Number(d.weekday) === weekday,
        );
        return {
          weekday,
          isOff: row?.isOff ?? false,
          turns: row
            ? turnRows
                .filter((t) => t.chamberDayId === row.id)
                .map((t) => ({
                  id: t.id,
                  startTime: t.startTime,
                  endTime: t.endTime,
                  maxPatients: t.maxPatients,
                  maxReportPatients: t.maxReportPatients,
                  slotDurationMinutes: t.slotDurationMinutes,
                  isActive: t.isActive,
                  sortOrder: t.sortOrder,
                  slotCapacity: slotCapacity(t),
                  reportSlotCapacity: slotCapacity(turnList(t, true)),
                }))
            : [],
        };
      });
      return {
        id: c.id,
        doctorId: c.doctorId,
        doctor: {
          id: c.doctor.id,
          name: c.doctor.name,
          nameBN: c.doctor.nameBN,
        },
        name: c.name,
        nameBN: c.nameBN,
        chamberType: c.chamberType,
        hospitalId: c.hospitalId,
        hospital: c.hospital
          ? {
              id: c.hospital.id,
              name: c.hospital.name,
              nameBN: c.hospital.nameBN,
            }
          : null,
        divisionId: c.divisionId,
        districtId: c.districtId,
        division: c.division ? toRef(c.division) : null,
        district: c.district ? toRef(c.district) : null,
        address: c.address,
        addressBN: c.addressBN,
        fee: c.fee,
        chargesReportFee: c.chargesReportFee,
        reportSerialMode: c.reportSerialMode,
        paymentMode: c.paymentMode,
        feeRules: toFeeRules(feeRules.filter((r) => r.chamberId === c.id)),
        description: c.description,
        descriptionBN: c.descriptionBN,
        advanceBookingDays: c.advanceBookingDays,
        isActive: c.isActive,
        days,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      };
    });
  }
}
