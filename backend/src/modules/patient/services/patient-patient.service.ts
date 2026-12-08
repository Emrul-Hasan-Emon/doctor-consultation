import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { PatientCommonService } from './patient-common.service';
import {
  PatientProfileDto,
  UpdateMyProfileDto,
} from '../dtos/patient-profile.dto';
import { Patient } from '../../../database/entities';
import { pickDefined } from '../../shared/utils/pick-defined';
import { ageFrom } from '../utils/patient-details';

/** The signed in patient's own record. */
@Injectable()
export class PatientPatientService {
  constructor(
    private readonly db: DatabaseService,
    private readonly common: PatientCommonService,
  ) {}

  async profile(actor: AuthActor): Promise<PatientProfileDto> {
    const p = await this.db.patientRepository.findOne({
      where: { id: actor.profileId },
      relations: { account: true, division: true, district: true },
    });
    if (!p) throw new NotFoundException('Patient not found');
    return {
      id: p.id,
      name: p.name,
      nameBN: p.nameBN,
      mobile: p.account.mobile,
      profilePicUrl: p.profilePicUrl,
      divisionId: p.divisionId,
      districtId: p.districtId,
      division: p.division?.name ?? null,
      district: p.district?.name ?? null,
      address: p.address,
      addressBN: p.addressBN,
      gender: p.gender,
      dateOfBirth: p.dateOfBirth,
      age: ageFrom(p.dateOfBirth),
      heightCm: p.heightCm === null ? null : Number(p.heightCm),
      weightKg: p.weightKg === null ? null : Number(p.weightKg),
      bloodGroup: p.bloodGroup,
      // A new patient is named by their number until they say who they are.
      profileComplete: p.name !== p.account.mobile,
    };
  }

  /** Changes the patient's own details. The mobile number cannot change here. */
  async update(
    actor: AuthActor,
    dto: UpdateMyProfileDto,
  ): Promise<PatientProfileDto> {
    await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(Patient);
      const patient = await repo.findOneBy({ id: actor.profileId });
      if (!patient) throw new NotFoundException('Patient not found');
      if (dto.divisionId !== undefined || dto.districtId !== undefined) {
        const divisionId = dto.divisionId ?? patient.divisionId;
        const districtId = dto.districtId ?? patient.districtId;
        if (divisionId !== null && districtId !== null) {
          await this.common.assertLocation(manager, divisionId, districtId);
        }
      }
      const { name, ...rest } = dto;
      await repo.update(patient.id, {
        ...pickDefined(rest, [
          'nameBN',
          'gender',
          'dateOfBirth',
          'bloodGroup',
          'divisionId',
          'districtId',
          'address',
          'addressBN',
        ]),
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(dto.heightCm !== undefined
          ? { heightCm: dto.heightCm === null ? null : String(dto.heightCm) }
          : {}),
        ...(dto.weightKg !== undefined
          ? { weightKg: dto.weightKg === null ? null : String(dto.weightKg) }
          : {}),
      });
    });
    return this.profile(actor);
  }

  async setPhoto(
    actor: AuthActor,
    file: Express.Multer.File | undefined,
  ): Promise<PatientProfileDto> {
    await this.common.setPhoto(actor.profileId, file, actor);
    return this.profile(actor);
  }

  async removePhoto(actor: AuthActor): Promise<PatientProfileDto> {
    await this.common.removePhoto(actor.profileId, actor);
    return this.profile(actor);
  }
}
