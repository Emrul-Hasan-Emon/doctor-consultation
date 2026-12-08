import { Injectable, NotFoundException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { generateAccessKey } from '../utils/access-key';
import type { AuthActor } from '../../auth/types/auth-actor';
import { AuditService } from '../../shared/audit/audit.service';
import {
  StoredFile,
  UploadService,
  UploadedImage,
} from '../../shared/upload/upload.service';
import { DatabaseService } from '../../../database/database.service';
import { Doctor } from '../../../database/entities';

export type ImageKind = 'profilePic' | 'signature';

const IMAGES = {
  profilePic: {
    folder: 'doctor/profile',
    visibility: 'public',
    path: 'profilePicPath',
    url: 'profilePicUrl',
  },
  signature: {
    folder: 'doctor/signature',
    visibility: 'private',
    path: 'signaturePath',
    url: 'signatureUrl',
  },
} as const;

/** Doctor writes shared by the role services. */
@Injectable()
export class DoctorCommonService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly uploads: UploadService,
  ) {}

  /** A key no other doctor has. 32^6 keys, so a repeat is very rare. */
  async newAccessKey(manager: EntityManager): Promise<string> {
    for (let i = 0; i < 10; i++) {
      const key = generateAccessKey();
      const taken = await manager
        .getRepository(Doctor)
        .exists({ where: { accessKey: key }, withDeleted: true });
      if (!taken) return key;
    }
    throw new Error('Could not make a free doctor key');
  }

  /** Gives the doctor a fresh key; the old one stops working at once. */
  async regenerateAccessKey(id: number, actor: AuthActor): Promise<string> {
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(Doctor);
      const doctor = await repo.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!doctor) throw new NotFoundException('Doctor not found');
      const key = await this.newAccessKey(manager);
      await repo.update(id, { accessKey: key });
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_NEW_ACCESS_KEY',
          entityType: 'Doctor',
          entityId: id,
          onBehalfOfDoctorId: id,
        },
        manager,
      );
      return key;
    });
  }

  async setImage(
    id: number,
    kind: ImageKind,
    file: UploadedImage | undefined,
    actor: AuthActor,
  ): Promise<void> {
    const { folder, visibility } = IMAGES[kind];
    await this.uploads.replaceImage(file, folder, visibility, (stored) =>
      this.saveImage(id, kind, stored, actor),
    );
  }

  async removeImage(
    id: number,
    kind: ImageKind,
    actor: AuthActor,
  ): Promise<void> {
    await this.uploads.remove(await this.saveImage(id, kind, null, actor));
  }

  private saveImage(
    id: number,
    kind: ImageKind,
    stored: StoredFile | null,
    actor: AuthActor,
  ): Promise<string | null> {
    const columns = IMAGES[kind];
    return this.db.transaction(async (manager) => {
      const doctor = await manager.getRepository(Doctor).findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!doctor) throw new NotFoundException('Doctor not found');
      await manager.getRepository(Doctor).update(id, {
        [columns.path]: stored?.path ?? null,
        [columns.url]: stored?.url ?? null,
      });
      await this.audit.log(
        actor,
        {
          action: `DOCTOR_${stored ? 'SET' : 'REMOVE'}_${kind.toUpperCase()}`,
          entityType: 'Doctor',
          entityId: id,
          onBehalfOfDoctorId: id,
        },
        manager,
      );
      return doctor[columns.path];
    });
  }
}
