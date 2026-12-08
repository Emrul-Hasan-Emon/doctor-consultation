import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AccountService } from '../../auth/services/account.service';
import { verifyPassword } from '../../shared/utils/password';
import { ChangePasswordDto } from '../dtos/change-password.dto';
import type { AuthActor } from '../../auth/types/auth-actor';
import { GeoCommonService } from '../../geo/services/geo-common.service';
import { AuditService } from '../../shared/audit/audit.service';
import {
  UploadService,
  UploadedImage,
} from '../../shared/upload/upload.service';
import { refLookup } from '../../shared/utils/id-list';
import { assertNotNull, pickDefined } from '../../shared/utils/pick-defined';
import { DatabaseService } from '../../../database/database.service';
import { Degree, Doctor, Speciality } from '../../../database/entities';
import {
  DoctorProfileDto,
  SELF_FIELDS,
  UpdateProfileDto,
} from '../dtos/doctor-profile.dto';
import { DoctorCommonService, ImageKind } from './doctor-common.service';

/** The signed in doctor's own record. */
@Injectable()
export class DoctorDoctorService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly uploads: UploadService,
    private readonly geo: GeoCommonService,
    private readonly common: DoctorCommonService,
    private readonly accounts: AccountService,
  ) {}

  /**
   * The doctor changes their own password. Every sign in, this one too, ends,
   * so the new password is the only way back in.
   */
  async changePassword(
    actor: AuthActor,
    dto: ChangePasswordDto,
  ): Promise<void> {
    const account = await this.db.userAccountRepository
      .createQueryBuilder('a')
      .addSelect('a.passwordHash')
      .where('a.id = :id', { id: actor.accountId })
      .getOne();
    // Not a 401: the portal treats that as a lost session and signs out.
    if (
      !account?.passwordHash ||
      !(await verifyPassword(dto.currentPassword, account.passwordHash))
    ) {
      throw new BadRequestException('The current password is wrong');
    }
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'The new password must differ from the current one',
      );
    }
    await this.accounts.setPassword(actor.accountId, dto.newPassword);
    await this.audit.log(actor, {
      action: 'DOCTOR_PASSWORD_CHANGE',
      entityType: 'Doctor',
      entityId: actor.profileId,
    });
  }

  async profile(doctorId: number): Promise<DoctorProfileDto> {
    const d = await this.db.doctorRepository.findOne({
      where: { id: doctorId },
      relations: { account: true },
    });
    if (!d) throw new NotFoundException('Doctor not found');
    const [specialities, degrees, profilePicUrl, signatureUrl] =
      await Promise.all([
        refLookup(this.db.manager, Speciality, d.specialityIds),
        refLookup(this.db.manager, Degree, d.degreeIds),
        this.uploads.url(d.profilePicPath, d.profilePicUrl),
        // Private file: this link expires.
        this.uploads.url(d.signaturePath, d.signatureUrl),
      ]);
    return {
      ...(Object.fromEntries(SELF_FIELDS.map((k) => [k, d[k]])) as Pick<
        Doctor,
        (typeof SELF_FIELDS)[number]
      >),
      id: d.id,
      accessKey: d.accessKey,
      name: d.name,
      mobile: d.account.mobile,
      email: d.account.email,
      status: d.status,
      bmdcCode: d.bmdcCode,
      profilePicUrl,
      signatureUrl,
      specialities: specialities(d.specialityIds),
      degrees: degrees(d.degreeIds),
    };
  }

  async update(
    actor: AuthActor,
    doctorId: number,
    dto: UpdateProfileDto,
  ): Promise<DoctorProfileDto> {
    assertNotNull(dto, ['consultationDurationMinutes', 'fee', 'followupFee']);
    await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(Doctor);
      const doctor = await repo.findOne({
        where: { id: doctorId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!doctor) throw new NotFoundException('Doctor not found');
      const patch = pickDefined(dto, SELF_FIELDS) as Partial<Doctor>;
      const next = { ...doctor, ...patch };
      for (const [prefix, label] of [
        ['present', 'Present address'],
        ['permanent', 'Permanent address'],
      ] as const) {
        await this.geo.assertSelection(
          manager,
          {
            divisionId: next[`${prefix}DivisionId`],
            districtId: next[`${prefix}DistrictId`],
            areaId: next[`${prefix}AreaId`],
            subAreaId: next[`${prefix}SubAreaId`],
          },
          label,
        );
      }
      if (Object.keys(patch).length) await repo.update(doctorId, patch);
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_UPDATE_PROFILE',
          entityType: 'Doctor',
          entityId: doctorId,
          changes: { ...dto },
          onBehalfOfDoctorId: doctorId,
        },
        manager,
      );
    });
    return this.profile(doctorId);
  }

  async setImage(
    actor: AuthActor,
    doctorId: number,
    kind: ImageKind,
    file: UploadedImage | undefined,
  ): Promise<DoctorProfileDto> {
    await this.common.setImage(doctorId, kind, file, actor);
    return this.profile(doctorId);
  }

  async removeImage(
    actor: AuthActor,
    doctorId: number,
    kind: ImageKind,
  ): Promise<DoctorProfileDto> {
    await this.common.removeImage(doctorId, kind, actor);
    return this.profile(doctorId);
  }

  async regenerateAccessKey(actor: AuthActor, doctorId: number) {
    return {
      accessKey: await this.common.regenerateAccessKey(doctorId, actor),
    };
  }
}
