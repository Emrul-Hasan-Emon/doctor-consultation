import { Injectable, NotFoundException } from '@nestjs/common';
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
