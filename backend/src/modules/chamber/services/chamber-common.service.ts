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
import { Chamber, ChamberFeeRule } from '../../../database/entities';
import {
  ChamberChangeKind,
  ChamberType,
  ReportSerialMode,
  VisitKind,
  WindowUnit,
} from '../../../database/enums';
import { ChamberResourceDto } from '../dtos/chamber-response.dto';
import { ReplaceScheduleDto } from '../dtos/chamber-schedule-input.dto';
import { CreateChamberDto } from '../dtos/create-chamber.dto';
import { UpdateChamberDto } from '../dtos/update-chamber.dto';
import { FeeRule, feePlanErrors, toFeeRules } from '../utils/fee-plan';
import { ChamberChangeLogService } from './chamber-change-log.service';
import { ChamberScheduleService } from './chamber-schedule.service';

/** What a chamber looked like before it existed: every tracked field empty. */
const blank = (doctorId: number) => ({ doctorId }) as Chamber;

/** Chamber writes shared by the role services. */
@Injectable()
export class ChamberCommonService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly schedule: ChamberScheduleService,
    private readonly history: ChamberChangeLogService,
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
      const fee = dto.fee ?? doctor.fee;
      const chargesReportFee = dto.chargesReportFee ?? false;
      // Without a plan of its own, a new chamber starts from the doctor's
      // follow-up fee.
      const feeRules: FeeRule[] =
        dto.feeRules ??
        (doctor.followupFee > 0 && doctor.followupFee !== fee
          ? [
              {
                kind: VisitKind.CONSULTATION,
                withinValue: 1,
                withinUnit: WindowUnit.MONTH,
                fee: doctor.followupFee,
              },
            ]
          : []);
      this.assertFeePlan({ fee, chargesReportFee, rules: feeRules });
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
          fee,
          chargesReportFee,
          reportSerialMode: dto.reportSerialMode,
          paymentMode: dto.paymentMode,
          description: dto.description ?? null,
          descriptionBN: dto.descriptionBN ?? null,
          advanceBookingDays: dto.advanceBookingDays ?? 30,
          isActive: dto.isActive ?? true,
        }),
      );
      await this.saveFeeRules(manager, chamber.id, feeRules);
      if (dto.days) {
        await this.schedule.replaceSchedule(manager, chamber.id, dto.days);
      }
      await this.history.record(
        manager,
        actor,
        chamber,
        ChamberChangeKind.CREATED,
        [
          ...(await this.history.diff(manager, blank(chamber.doctorId), {
            name: chamber.name,
            hospitalId: chamber.hospitalId,
            divisionId: chamber.divisionId,
            districtId: chamber.districtId,
            address: chamber.address,
            fee: chamber.fee,
            chargesReportFee: chamber.chargesReportFee,
            reportSerialMode: chamber.reportSerialMode,
            paymentMode: chamber.paymentMode,
            advanceBookingDays: chamber.advanceBookingDays,
            isActive: chamber.isActive,
          })),
          ...(feeRules.length
            ? [
                {
                  field: 'feeRules',
                  from: null,
                  to: this.history.describeFeeRules(toFeeRules(feeRules)),
                },
              ]
            : []),
          ...(dto.days?.length
            ? [
                {
                  field: 'schedule',
                  from: null,
                  to: this.history.describeSchedule(dto.days),
                },
              ]
            : []),
        ],
      );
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
      if (
        [
          dto.fee,
          dto.chargesReportFee,
          dto.reportSerialMode,
          dto.paymentMode,
          dto.feeRules,
        ].includes(null as never)
      ) {
        throw new BadRequestException('Fee settings cannot be null');
      }
      const stored = await manager
        .getRepository(ChamberFeeRule)
        .findBy({ chamberId: id });
      const chargesReportFee = dto.chargesReportFee ?? chamber.chargesReportFee;
      // Switching the charge off drops the report fees unless new ones came.
      const feeRules: FeeRule[] =
        dto.feeRules ??
        stored.filter((r) => chargesReportFee || r.kind !== VisitKind.REPORT);
      this.assertFeePlan({
        fee: dto.fee ?? chamber.fee,
        chargesReportFee,
        rules: feeRules,
      });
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
      // One list from now on, so none may be left holding a separate serial.
      if (
        dto.reportSerialMode === ReportSerialMode.SHARED &&
        chamber.reportSerialMode === ReportSerialMode.SEPARATE
      ) {
        const held = await this.schedule.countFutureReportSerials(manager, id);
        if (held > 0) {
          throw new ConflictException(
            `Chamber has ${held} upcoming report show(s) with a separate serial; move or cancel them before sharing one list`,
          );
        }
      }
      await this.schedule.assertChamberInfo(
        manager,
        { chamberType, hospitalId, ...place },
        hospitalId !== chamber.hospitalId,
      );
      const fields = { ...dto };
      delete fields.feeRules;
      const changes = await this.history.diff(manager, chamber, {
        ...fields,
        ...place,
        hospitalId,
      });
      await manager
        .getRepository(Chamber)
        .update(id, { ...fields, ...place, chamberType, hospitalId });
      // Saving an unchanged plan must not rewrite its rows.
      if (
        JSON.stringify(toFeeRules(feeRules)) !==
        JSON.stringify(toFeeRules(stored))
      ) {
        await this.saveFeeRules(manager, id, feeRules);
        changes.push({
          field: 'feeRules',
          from: this.history.describeFeeRules(toFeeRules(stored)),
          to: this.history.describeFeeRules(toFeeRules(feeRules)),
        });
      }
      await this.history.record(
        manager,
        actor,
        chamber,
        ChamberChangeKind.UPDATED,
        changes,
      );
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
      const before = this.history.describeSchedule(
        (await this.schedule.getResource(id)).days,
      );
      await this.schedule.replaceSchedule(manager, id, dto.days);
      const after = this.history.describeSchedule(dto.days);
      if (JSON.stringify(before) !== JSON.stringify(after)) {
        await this.history.record(
          manager,
          actor,
          chamber,
          ChamberChangeKind.SCHEDULE_CHANGED,
          [{ field: 'schedule', from: before, to: after }],
        );
      }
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
      await this.history.record(
        manager,
        actor,
        chamber,
        ChamberChangeKind.DELETED,
        [],
      );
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

  private assertFeePlan(plan: Parameters<typeof feePlanErrors>[0]) {
    const errors = feePlanErrors(plan);
    if (errors.length) throw new BadRequestException(errors);
  }

  /**
   * Replaces every time frame of a chamber. The old rows are soft deleted, so
   * what applied earlier can still be read. The caller holds the chamber lock.
   */
  private async saveFeeRules(
    manager: EntityManager,
    chamberId: number,
    rules: readonly FeeRule[],
  ): Promise<void> {
    const repo = manager.getRepository(ChamberFeeRule);
    await repo.softDelete({ chamberId });
    if (rules.length) {
      await repo.save(
        toFeeRules(rules).map((rule) => repo.create({ ...rule, chamberId })),
      );
    }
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
