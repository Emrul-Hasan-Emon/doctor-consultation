import { OPEN_STATUSES } from '../../appointment/utils/status-rules';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { In } from 'typeorm';
import { AuditService } from '../../shared/audit/audit.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { isValidDate, todayDhaka } from '../../shared/utils/date';
import { DatabaseService } from '../../../database/database.service';
import {
  Appointment,
  AppointmentStatusLog,
  Doctor,
  DoctorOffDate,
} from '../../../database/entities';
import { ActorType, AppointmentStatus } from '../../../database/enums';
import { ChamberScheduleService } from '../../chamber/services/chamber-schedule.service';
import { CreateOffDateDto } from '../dtos/create-off-date.dto';
import {
  CreatedOffDateDto,
  DoctorScheduleOverviewDto,
  OffDateDto,
} from '../dtos/schedule-response.dto';

const CANCEL_REASON = 'Doctor unavailable';

export const toOffDate = (o: DoctorOffDate): OffDateDto => ({
  id: o.id,
  date: o.date,
  reason: o.reason,
  reasonBN: o.reasonBN,
});

/** One doctor's week and days off, shared by the role services. */
@Injectable()
export class ScheduleCommonService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly chambers: ChamberScheduleService,
  ) {}

  async doctorOverview(doctorId: number): Promise<DoctorScheduleOverviewDto> {
    const doctor = await this.getDoctor(doctorId);
    const [chambers, offDates] = await Promise.all([
      this.chambers.getResources({ doctorId }),
      this.db.doctorOffDateRepository
        .createQueryBuilder('o')
        .where('o.doctorId = :doctorId', { doctorId })
        .andWhere('o.date >= :today', { today: todayDhaka() })
        .orderBy('o.date', 'ASC')
        .getMany(),
    ]);
    return {
      doctor: {
        id: doctor.id,
        name: doctor.name,
        nameBN: doctor.nameBN,
        consultationDurationMinutes: doctor.consultationDurationMinutes,
        fee: doctor.fee,
        followupFee: doctor.followupFee,
      },
      chambers,
      offDates: offDates.map(toOffDate),
    };
  }

  async createOffDate(
    actor: AuthActor,
    doctorId: number,
    dto: CreateOffDateDto,
  ): Promise<CreatedOffDateDto> {
    if (!isValidDate(dto.date)) {
      throw new BadRequestException('date must be a valid YYYY-MM-DD date');
    }
    if (dto.date < todayDhaka()) {
      throw new BadRequestException('date must be today or later');
    }
    await this.getDoctor(doctorId);
    // Actor types and account types share their names.
    const actorType = actor.type as unknown as ActorType;

    return this.db.transaction(async (manager) => {
      // Excludes bookings (they share-lock the doctor) until this commits.
      await manager.getRepository(Doctor).findOne({
        where: { id: doctorId },
        lock: { mode: 'pessimistic_write' },
      });
      const offRepo = manager.getRepository(DoctorOffDate);
      if (await offRepo.existsBy({ doctorId, date: dto.date })) {
        throw new ConflictException('Doctor is already off on this date');
      }
      const apptRepo = manager.getRepository(Appointment);
      const scheduled = await apptRepo.find({
        where: {
          doctorId,
          appointmentDate: dto.date,
          status: In([...OPEN_STATUSES]),
        },
        lock: { mode: 'pessimistic_write' },
      });
      if (scheduled.length > 0 && !dto.cancelAppointments) {
        throw new ConflictException(
          `${scheduled.length} scheduled appointment(s) exist on this date; cancel them to add the day off`,
        );
      }
      const off = await offRepo.save(
        offRepo.create({
          doctorId,
          date: dto.date,
          reason: dto.reason ?? null,
          reasonBN: dto.reasonBN ?? null,
        }),
      );
      if (scheduled.length > 0) {
        await apptRepo.update(
          { id: In(scheduled.map((a) => a.id)) },
          {
            status: AppointmentStatus.CANCELLED,
            cancelledAt: new Date(),
            cancelledByType: actorType,
            cancelledById: actor.profileId,
            cancelReason: CANCEL_REASON,
          },
        );
        const logRepo = manager.getRepository(AppointmentStatusLog);
        await logRepo.insert(
          scheduled.map((a) => ({
            appointmentId: a.id,
            fromStatus: a.status,
            toStatus: AppointmentStatus.CANCELLED,
            actorType: actorType,
            actorId: actor.profileId,
            reason: CANCEL_REASON,
          })),
        );
      }
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_OFF_DATE_CREATE',
          entityType: 'DoctorOffDate',
          entityId: off.id,
          changes: {
            date: dto.date,
            reason: dto.reason ?? null,
            reasonBN: dto.reasonBN ?? null,
            cancelledAppointments: scheduled.length,
          },
          onBehalfOfDoctorId: doctorId,
        },
        manager,
      );
      return { ...toOffDate(off), cancelledAppointments: scheduled.length };
    });
  }

  async removeOffDate(
    actor: AuthActor,
    doctorId: number,
    id: number,
  ): Promise<void> {
    await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(DoctorOffDate);
      const off = await repo.findOneBy({ id, doctorId });
      if (!off) throw new NotFoundException('Off date not found');
      await repo.delete(id);
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_OFF_DATE_DELETE',
          entityType: 'DoctorOffDate',
          entityId: id,
          changes: { date: off.date },
          onBehalfOfDoctorId: doctorId,
        },
        manager,
      );
    });
  }

  async getDoctor(doctorId: number) {
    const doctor = await this.db.doctorRepository.findOneBy({ id: doctorId });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }
}
