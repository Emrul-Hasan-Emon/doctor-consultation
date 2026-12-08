import { BadRequestException, Injectable } from '@nestjs/common';
import { EntityManager, In } from 'typeorm';
import { AuditService } from '../../shared/audit/audit.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { AccountService } from '../../auth/services/account.service';
import { UploadService } from '../../shared/upload/upload.service';
import type {
  StoredFile,
  UploadedImage,
} from '../../shared/upload/upload.service';
import { NotFoundException } from '@nestjs/common';
import { pickDefined } from '../../shared/utils/pick-defined';
import { DatabaseService } from '../../../database/database.service';
import {
  District,
  Division,
  Doctor,
  DoctorPatient,
  Patient,
} from '../../../database/entities';
import { UserType } from '../../../database/enums';
import { CreatePatientDto } from '../dtos/admin-patient.dto';

export const PROFILE_FIELDS = [
  'name',
  'nameBN',
  'divisionId',
  'districtId',
  'address',
  'addressBN',
] as const;

/** Patient writes shared by the role services. */
@Injectable()
export class PatientCommonService {
  constructor(
    private readonly db: DatabaseService,
    private readonly accounts: AccountService,
    private readonly audit: AuditService,
    private readonly uploads: UploadService,
  ) {}

  /** Creates the account, the profile and the doctor links. Returns the id. */
  async create(dto: CreatePatientDto, actor: AuthActor): Promise<number> {
    return this.db.transaction(async (manager) => {
      await this.assertLocation(manager, dto.divisionId, dto.districtId);
      await this.assertActiveDoctors(manager, dto.doctorIds);
      const account = await this.accounts.create(manager, {
        type: UserType.PATIENT,
        mobile: dto.mobile,
      });
      const repo = manager.getRepository(Patient);
      const patient = await repo.save(
        repo.create({
          accountId: account.id,
          ...pickDefined(dto, PROFILE_FIELDS),
        }),
      );
      const linkRepo = manager.getRepository(DoctorPatient);
      await linkRepo.save(
        dto.doctorIds.map((doctorId) =>
          linkRepo.create({
            doctorId,
            patientId: patient.id,
          }),
        ),
      );
      await this.audit.log(
        actor,
        {
          action: 'PATIENT_CREATE',
          entityType: 'Patient',
          entityId: patient.id,
          changes: {
            ...pickDefined(dto, PROFILE_FIELDS),
            mobile: account.mobile,
            doctorIds: dto.doctorIds,
          },
        },
        manager,
      );
      for (const doctorId of dto.doctorIds) {
        await this.logLink(
          actor,
          'PATIENT_DOCTOR_LINK',
          patient.id,
          doctorId,
          manager,
        );
      }
      return patient.id;
    });
  }

  /**
   * Replaces the photo. With `doctorId`, only a patient on that doctor's list
   * may be changed.
   */
  async setPhoto(
    id: number,
    file: UploadedImage | undefined,
    actor: AuthActor,
    doctorId?: number,
  ): Promise<void> {
    await this.assertReachable(id, doctorId);
    await this.uploads.replaceImage(file, 'patient', 'public', (stored) =>
      this.savePhoto(id, stored, actor),
    );
  }

  async removePhoto(
    id: number,
    actor: AuthActor,
    doctorId?: number,
  ): Promise<void> {
    await this.assertReachable(id, doctorId);
    await this.uploads.remove(await this.savePhoto(id, null, actor));
  }

  private async assertReachable(id: number, doctorId?: number) {
    if (doctorId === undefined) return;
    const linked = await this.db.doctorPatientRepository.exists({
      where: { patientId: id, doctorId, isActive: true },
    });
    if (!linked) throw new NotFoundException('Patient not found');
  }

  private savePhoto(
    id: number,
    stored: StoredFile | null,
    actor: AuthActor,
  ): Promise<string | null> {
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(Patient);
      const patient = await repo.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!patient) throw new NotFoundException('Patient not found');
      await repo.update(id, {
        profilePicPath: stored?.path ?? null,
        profilePicUrl: stored?.url ?? null,
      });
      await this.audit.log(
        actor,
        {
          action: stored ? 'PATIENT_SET_PHOTO' : 'PATIENT_REMOVE_PHOTO',
          entityType: 'Patient',
          entityId: id,
        },
        manager,
      );
      return patient.profilePicPath;
    });
  }

  logLink(
    actor: AuthActor,
    action: string,
    patientId: number,
    doctorId: number,
    manager: EntityManager,
  ) {
    return this.audit.log(
      actor,
      {
        action,
        entityType: 'Patient',
        entityId: patientId,
        changes: { doctorId },
        onBehalfOfDoctorId: doctorId,
      },
      manager,
    );
  }

  async assertLocation(
    manager: EntityManager,
    divisionId: number,
    districtId: number,
  ) {
    const division = await manager
      .getRepository(Division)
      .exists({ where: { id: divisionId } });
    if (!division) throw new BadRequestException('Division not found');
    const district = await manager.getRepository(District).findOne({
      where: { id: districtId },
      select: { id: true, divisionId: true },
    });
    if (!district) throw new BadRequestException('District not found');
    if (district.divisionId !== divisionId)
      throw new BadRequestException('District does not belong to the division');
  }

  async assertActiveDoctors(manager: EntityManager, ids: number[]) {
    const unique = [...new Set(ids)];
    const doctors = await manager.getRepository(Doctor).find({
      where: { id: In(unique) },
      select: { id: true, isActive: true },
    });
    const ok = new Set(doctors.filter((d) => d.isActive).map((d) => d.id));
    const bad = unique.filter((id) => !ok.has(id));
    if (bad.length) {
      throw new BadRequestException(
        `Doctors not found or not active: ${bad.join(', ')}`,
      );
    }
  }
}
