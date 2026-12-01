import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { AuditService } from '../../shared/audit/audit.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { DatabaseService } from '../../../database/database.service';
import { Chamber } from '../../../database/entities';
import { ChamberType } from '../../../database/enums';
import { ChamberResourceDto } from '../dtos/chamber-response.dto';
import { ReplaceScheduleDto } from '../dtos/chamber-schedule-input.dto';
import { CreateChamberDto } from '../dtos/create-chamber.dto';
import { UpdateChamberDto } from '../dtos/update-chamber.dto';
import { ChamberScheduleService } from './chamber-schedule.service';

/** Chamber writes shared by the role services. */
@Injectable()
export class ChamberCommonService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly schedule: ChamberScheduleService,
  ) {}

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

  /** `ownerId` limits the change to that doctor's chambers. */
  async update(
    actor: AuthActor,
    id: number,
    dto: UpdateChamberDto,
    ownerId?: number,
  ): Promise<ChamberResourceDto> {
    await this.db.transaction(async (manager) => {
      const chamber = await this.lockOwned(manager, id, ownerId);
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
      // Switched off, its hours no longer block others, so the doctor could
      // be booked twice for the same time.
      if (dto.isActive === false && chamber.isActive) {
        const booked = await this.schedule.countFutureScheduled(manager, id);
        if (booked > 0) {
          throw new ConflictException(
            `Chamber has ${booked} scheduled appointment(s) from today onward; cancel them before switching it off`,
          );
        }
      }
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
    ownerId?: number,
  ): Promise<ChamberResourceDto> {
    await this.db.transaction(async (manager) => {
      const chamber = await this.lockOwned(manager, id, ownerId);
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

  async remove(actor: AuthActor, id: number, ownerId?: number): Promise<void> {
    await this.db.transaction(async (manager) => {
      const chamber = await this.lockOwned(manager, id, ownerId);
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

  /** Locks the chamber; another doctor's one looks like it does not exist. */
  private async lockOwned(
    manager: EntityManager,
    id: number,
    ownerId?: number,
  ): Promise<Chamber> {
    const chamber = await this.schedule.lockChamber(manager, id);
    if (ownerId !== undefined && chamber.doctorId !== ownerId) {
      throw new NotFoundException('Chamber not found');
    }
    return chamber;
  }
}
