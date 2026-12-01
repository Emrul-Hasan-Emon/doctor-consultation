import { Injectable } from '@nestjs/common';
import { EntityManager, IsNull } from 'typeorm';
import { UploadService } from '../../shared/upload/upload.service';
import { DatabaseService } from '../../../database/database.service';
import { PrescriptionTemplate } from '../../../database/entities';
import { DEFAULT_LAYOUT } from '../utils/default-layout';

/** Which design applies, and how it is sent to a screen. */
@Injectable()
export class PrescriptionTemplateCommonService {
  constructor(
    private readonly db: DatabaseService,
    private readonly uploads: UploadService,
  ) {}

  /** The current version of exactly this scope. */
  own(
    doctorId: number,
    chamberId: number | null,
    manager: EntityManager = this.db.manager,
  ): Promise<PrescriptionTemplate | null> {
    return manager.getRepository(PrescriptionTemplate).findOne({
      where: { doctorId, chamberId: chamberId ?? IsNull() },
      order: { id: 'DESC' },
    });
  }

  /** The chamber's design, else the doctor's, else none (the built-in one). */
  async effective(
    doctorId: number,
    chamberId: number | null,
    manager: EntityManager = this.db.manager,
  ): Promise<PrescriptionTemplate | null> {
    const chamber = chamberId
      ? await this.own(doctorId, chamberId, manager)
      : null;
    return chamber ?? this.own(doctorId, null, manager);
  }

  /** A version by id, even when its design was removed since. */
  version(id: number): Promise<PrescriptionTemplate | null> {
    return this.db.prescriptionTemplateRepository.findOne({
      where: { id },
      withDeleted: true,
    });
  }

  async view(row: PrescriptionTemplate | null) {
    const [backgroundUrl, nextBackgroundUrl] = await Promise.all([
      this.uploads.url(row?.backgroundPath ?? null),
      this.uploads.url(row?.nextBackgroundPath ?? null),
    ]);
    return {
      templateId: row?.id ?? null,
      layout: row?.layout ?? DEFAULT_LAYOUT,
      printBackground: row?.printBackground ?? true,
      backgroundUrl,
      nextBackgroundUrl,
    };
  }
}
