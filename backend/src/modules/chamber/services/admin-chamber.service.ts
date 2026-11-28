import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { toRef } from '../../shared/dto/ref.dto';
import { Brackets } from 'typeorm';
import { AuditService } from '../../shared/audit/audit.service';
import { paginated, Paginated } from '../../shared/dto/paginated';
import type { AuthActor } from '../../auth/types/auth-actor';
import { escapeLike } from '../../shared/utils/like';
import { DatabaseService } from '../../../database/database.service';
import { Chamber, ChamberTurn } from '../../../database/entities';
import { ChamberType } from '../../../database/enums';
import { ChamberQueryDto } from '../dtos/chamber-query.dto';
import {
  ChamberListItemDto,
  ChamberResourceDto,
} from '../dtos/chamber-response.dto';
import { ReplaceScheduleDto } from '../dtos/chamber-schedule-input.dto';
import { CreateChamberDto } from '../dtos/create-chamber.dto';
import { UpdateChamberDto } from '../dtos/update-chamber.dto';
import { ChamberScheduleService } from './chamber-schedule.service';

@Injectable()
export class AdminChamberService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly schedule: ChamberScheduleService,
  ) {}

  async list(query: ChamberQueryDto): Promise<Paginated<ChamberListItemDto>> {
    const qb = this.db.chamberRepository
      .createQueryBuilder('c')
      .innerJoinAndSelect('c.doctor', 'd')
      .leftJoinAndSelect('c.hospital', 'h')
      .leftJoinAndSelect('c.division', 'dv')
      .leftJoinAndSelect('c.district', 'ds');
    if (query.doctorId) qb.andWhere('c.doctorId = :doctorId', query);
    if (query.hospitalId) qb.andWhere('c.hospitalId = :hospitalId', query);
    if (query.chamberType) qb.andWhere('c.chamberType = :chamberType', query);
    if (query.divisionId) qb.andWhere('c.divisionId = :divisionId', query);
    if (query.isActive !== undefined) {
      qb.andWhere('c.isActive = :isActive', query);
    }
    if (query.search) {
      const search = `%${escapeLike(query.search)}%`;
      qb.andWhere(
        new Brackets((w) =>
          w
            .where('c.name ILIKE :search')
            .orWhere('c.nameBN ILIKE :search')
            .orWhere('c.address ILIKE :search')
            .orWhere('d.name ILIKE :search')
            .orWhere('d.nameBN ILIKE :search')
            .orWhere('h.name ILIKE :search')
            .orWhere('h.nameBN ILIKE :search'),
        ),
      ).setParameter('search', search);
    }
    const [rows, total] = await qb
      .orderBy('c.id', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();

    const open = rows.length
      ? await this.db.chamberDayRepository
          .createQueryBuilder('day')
          .select('day.chamberId', 'chamberId')
          .addSelect('day.weekday', 'weekday')
          .innerJoin(ChamberTurn, 't', 't.chamberDayId = day.id')
          .where('day.chamberId IN (:...ids)', { ids: rows.map((r) => r.id) })
          .andWhere('day.isOff = false')
          .andWhere('t.isActive = true')
          .groupBy('day.chamberId')
          .addGroupBy('day.weekday')
          .getRawMany<{ chamberId: number; weekday: number }>()
      : [];
    const openDays = new Map<number, number[]>();
    for (const o of open) {
      const list = openDays.get(Number(o.chamberId)) ?? [];
      list.push(Number(o.weekday));
      openDays.set(Number(o.chamberId), list);
    }

    const items = rows.map((c) => ({
      id: c.id,
      name: c.name,
      nameBN: c.nameBN,
      chamberType: c.chamberType,
      doctor: { id: c.doctor.id, name: c.doctor.name, nameBN: c.doctor.nameBN },
      hospital: c.hospital
        ? {
            id: c.hospital.id,
            name: c.hospital.name,
            nameBN: c.hospital.nameBN,
          }
        : null,
      division: c.division ? toRef(c.division) : null,
      district: c.district ? toRef(c.district) : null,
      address: c.address,
      fee: c.fee,
      followupFee: c.followupFee,
      isActive: c.isActive,
      openDays: (openDays.get(c.id) ?? []).sort((a, b) => a - b),
    }));
    return paginated(items, total, query.page, query.limit);
  }

  get(id: number): Promise<ChamberResourceDto> {
    return this.schedule.getResource(id);
  }

  async create(
    actor: AuthActor,
    dto: CreateChamberDto,
  ): Promise<ChamberResourceDto> {
    const id = await this.db.transaction(async (manager) => {
      const doctor = await this.schedule.getActiveDoctor(manager, dto.doctorId);
      await this.schedule.lockDoctorSchedule(manager, doctor.id);
      const online = dto.chamberType === ChamberType.ONLINE;
      const place = {
        divisionId: online ? null : (dto.divisionId ?? null),
        districtId: online ? null : (dto.districtId ?? null),
        address: online ? null : dto.address?.trim() || null,
      };
      await this.schedule.assertChamberInfo(manager, {
        chamberType: dto.chamberType,
        hospitalId: dto.hospitalId ?? null,
        ...place,
      });
      if (
        online &&
        (await manager
          .getRepository(Chamber)
          .existsBy({ doctorId: doctor.id, chamberType: ChamberType.ONLINE }))
      ) {
        throw new ConflictException(
          'This doctor already has online consultation',
        );
      }
      const repo = manager.getRepository(Chamber);
      const chamber = await repo.save(
        repo.create({
          doctorId: dto.doctorId,
          name: dto.name ?? (online ? 'Online consultation' : null),
          nameBN: dto.nameBN ?? null,
          chamberType: dto.chamberType,
          hospitalId: dto.hospitalId ?? null,
          ...place,
          addressBN: online ? null : (dto.addressBN ?? null),
          fee: dto.fee ?? doctor.fee,
          followupFee: dto.followupFee ?? doctor.followupFee,
          description: dto.description ?? null,
          descriptionBN: dto.descriptionBN ?? null,
          advanceBookingDays: dto.advanceBookingDays ?? 30,
          isActive: dto.isActive ?? true,
        }),
      );
      if (dto.days) {
        await this.schedule.replaceSchedule(manager, chamber.id, dto.days);
      }
      await this.audit.log(
        actor,
        {
          action: 'CHAMBER_CREATE',
          entityType: 'Chamber',
          entityId: chamber.id,
          changes: { ...dto },
          onBehalfOfDoctorId: chamber.doctorId,
        },
        manager,
      );
      return chamber.id;
    });
    return this.schedule.getResource(id);
  }

  async update(
    actor: AuthActor,
    id: number,
    dto: UpdateChamberDto,
  ): Promise<ChamberResourceDto> {
    await this.db.transaction(async (manager) => {
      const chamber = await this.schedule.lockChamber(manager, id);
      const chamberType = dto.chamberType ?? chamber.chamberType;
      const online = chamberType === ChamberType.ONLINE;
      if (online !== (chamber.chamberType === ChamberType.ONLINE)) {
        throw new BadRequestException(
          'A chamber cannot be changed to or from online',
        );
      }
      if (dto.fee === null || dto.followupFee === null) {
        throw new BadRequestException('Fees cannot be null');
      }
      let hospitalId =
        dto.hospitalId !== undefined ? dto.hospitalId : chamber.hospitalId;
      if (chamberType === ChamberType.SELF && dto.hospitalId === undefined) {
        hospitalId = null;
      }
      const place = {
        divisionId: online ? null : (dto.divisionId ?? chamber.divisionId),
        districtId: online ? null : (dto.districtId ?? chamber.districtId),
        address: online
          ? null
          : dto.address !== undefined
            ? dto.address
            : chamber.address,
      };
      await this.schedule.assertChamberInfo(
        manager,
        { chamberType, hospitalId, ...place },
        hospitalId !== chamber.hospitalId,
      );
      await manager
        .getRepository(Chamber)
        .update(id, { ...dto, ...place, chamberType, hospitalId });
      // Switching a chamber back on must not put the doctor in two places.
      if (dto.isActive === true && !chamber.isActive) {
        await this.schedule.assertNoOverlap(manager, id, chamber.doctorId);
      }
      await this.audit.log(
        actor,
        {
          action: 'CHAMBER_UPDATE',
          entityType: 'Chamber',
          entityId: id,
          changes: { ...dto },
          onBehalfOfDoctorId: chamber.doctorId,
        },
        manager,
      );
    });
    return this.schedule.getResource(id);
  }

  async replaceSchedule(
    actor: AuthActor,
    id: number,
    dto: ReplaceScheduleDto,
  ): Promise<ChamberResourceDto> {
    await this.db.transaction(async (manager) => {
      const chamber = await this.schedule.lockChamber(manager, id);
      await this.schedule.replaceSchedule(manager, id, dto.days);
      await this.audit.log(
        actor,
        {
          action: 'CHAMBER_SCHEDULE_REPLACE',
          entityType: 'Chamber',
          entityId: id,
          changes: { days: dto.days },
          onBehalfOfDoctorId: chamber.doctorId,
        },
        manager,
      );
    });
    return this.schedule.getResource(id);
  }

  async remove(actor: AuthActor, id: number): Promise<void> {
    await this.db.transaction(async (manager) => {
      const chamber = await this.schedule.lockChamber(manager, id);
      const count = await this.schedule.countFutureScheduled(manager, id);
      if (count > 0) {
        throw new ConflictException(
          `Chamber has ${count} scheduled appointment(s) from today onward; cancel them first`,
        );
      }
      await manager.getRepository(Chamber).softDelete(id);
      await this.audit.log(
        actor,
        {
          action: 'CHAMBER_DELETE',
          entityType: 'Chamber',
          entityId: id,
          onBehalfOfDoctorId: chamber.doctorId,
        },
        manager,
      );
    });
  }
}
