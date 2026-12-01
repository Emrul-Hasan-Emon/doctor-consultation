import { Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager, IsNull } from 'typeorm';
import type { AuthActor } from '../../auth/types/auth-actor';
import { AuditService } from '../../shared/audit/audit.service';
import {
  UploadService,
  UploadedImage,
} from '../../shared/upload/upload.service';
import { DatabaseService } from '../../../database/database.service';
import {
  Chamber,
  Doctor,
  PrescriptionTemplate,
} from '../../../database/entities';
import {
  CopyPrescriptionTemplateDto,
  SavePrescriptionTemplateDto,
} from '../dtos/prescription-template.dto';
import { DEFAULT_LAYOUT } from '../utils/default-layout';
import { PrescriptionTemplateCommonService } from './prescription-template-common.service';

type Changes = Partial<
  Pick<
    PrescriptionTemplate,
    'layout' | 'printBackground' | 'backgroundPath' | 'nextBackgroundPath'
  >
>;

/** Admin designs prescriptions on a doctor's behalf. */
@Injectable()
export class AdminPrescriptionTemplateService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly uploads: UploadService,
    private readonly common: PrescriptionTemplateCommonService,
  ) {}

  async get(doctorId: number, chamberId: number | null) {
    await this.assertScope(this.db.manager, doctorId, chamberId);
    const row = await this.common.effective(doctorId, chamberId);
    const source = !row
      ? ('default' as const)
      : row.chamberId
        ? ('chamber' as const)
        : ('doctor' as const);
    return { source, ...(await this.common.view(row)) };
  }

  async save(
    doctorId: number,
    chamberId: number | null,
    dto: SavePrescriptionTemplateDto,
    actor: AuthActor,
  ) {
    await this.addVersion(doctorId, chamberId, actor, {
      // A plain copy: the DTO classes are not part of the stored design.
      layout: JSON.parse(
        JSON.stringify(dto.layout),
      ) as SavePrescriptionTemplateDto['layout'],
      printBackground: dto.printBackground,
    });
    return this.get(doctorId, chamberId);
  }

  /**
   * Takes over what applies to another doctor or chamber. The images stay
   * where they are: files are never deleted, so two designs can share one.
   */
  async copy(
    doctorId: number,
    chamberId: number | null,
    dto: CopyPrescriptionTemplateDto,
    actor: AuthActor,
  ) {
    const from = dto.fromChamberId ?? null;
    await this.assertScope(this.db.manager, dto.fromDoctorId, from);
    const source = await this.common.effective(dto.fromDoctorId, from);
    await this.addVersion(doctorId, chamberId, actor, {
      layout: source?.layout ?? DEFAULT_LAYOUT,
      ...(dto.withBackgrounds
        ? {
            backgroundPath: source?.backgroundPath ?? null,
            nextBackgroundPath: source?.nextBackgroundPath ?? null,
            printBackground: source?.printBackground ?? true,
          }
        : {}),
    });
    return this.get(doctorId, chamberId);
  }

  async setBackground(
    doctorId: number,
    chamberId: number | null,
    page: 'first' | 'next',
    file: UploadedImage | undefined,
    actor: AuthActor,
  ) {
    await this.assertScope(this.db.manager, doctorId, chamberId);
    const stored = await this.uploads.saveImage(
      file,
      'prescription/background',
      'private',
    );
    try {
      // The old file stays: completed prescriptions still show it.
      await this.addVersion(doctorId, chamberId, actor, {
        [column(page)]: stored.path,
      });
    } catch (error) {
      await this.uploads.remove(stored.path);
      throw error;
    }
    return this.get(doctorId, chamberId);
  }

  async removeBackground(
    doctorId: number,
    chamberId: number | null,
    page: 'first' | 'next',
    actor: AuthActor,
  ) {
    await this.addVersion(doctorId, chamberId, actor, {
      [column(page)]: null,
    });
    return this.get(doctorId, chamberId);
  }

  /** Back to the doctor's design, or to the built-in one. */
  async remove(
    doctorId: number,
    chamberId: number | null,
    actor: AuthActor,
  ): Promise<void> {
    await this.db.transaction(async (m) => {
      await this.assertScope(m, doctorId, chamberId, true);
      const result = await m
        .getRepository(PrescriptionTemplate)
        .softDelete({ doctorId, chamberId: chamberId ?? IsNull() });
      if (!result.affected) return;
      await this.audit.log(
        actor,
        {
          action: 'PRESCRIPTION_TEMPLATE_REMOVE',
          entityType: 'Doctor',
          entityId: doctorId,
          onBehalfOfDoctorId: doctorId,
        },
        m,
      );
    });
  }

  /** Copies what applies now, with the changes, as this scope's new version. */
  private addVersion(
    doctorId: number,
    chamberId: number | null,
    actor: AuthActor,
    changes: Changes,
  ): Promise<void> {
    return this.db.transaction(async (m) => {
      await this.assertScope(m, doctorId, chamberId, true);
      const base = await this.common.effective(doctorId, chamberId, m);
      const repo = m.getRepository(PrescriptionTemplate);
      const saved = await repo.save(
        repo.create({
          doctorId,
          chamberId,
          layout: base?.layout ?? DEFAULT_LAYOUT,
          backgroundPath: base?.backgroundPath ?? null,
          nextBackgroundPath: base?.nextBackgroundPath ?? null,
          printBackground: base?.printBackground ?? true,
          ...changes,
        }),
      );
      await this.audit.log(
        actor,
        {
          action: 'PRESCRIPTION_TEMPLATE_SAVE',
          entityType: 'PrescriptionTemplate',
          entityId: saved.id,
          onBehalfOfDoctorId: doctorId,
        },
        m,
      );
    });
  }

  /** `lock` makes two saves of one doctor wait for each other. */
  private async assertScope(
    m: EntityManager,
    doctorId: number,
    chamberId: number | null,
    lock = false,
  ): Promise<void> {
    const doctor = await m.getRepository(Doctor).findOne({
      where: { id: doctorId },
      ...(lock ? { lock: { mode: 'pessimistic_write' as const } } : {}),
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    if (
      chamberId &&
      !(await m.getRepository(Chamber).existsBy({ id: chamberId, doctorId }))
    ) {
      throw new NotFoundException('Chamber not found');
    }
  }
}

const column = (page: 'first' | 'next') =>
  page === 'first' ? 'backgroundPath' : 'nextBackgroundPath';
