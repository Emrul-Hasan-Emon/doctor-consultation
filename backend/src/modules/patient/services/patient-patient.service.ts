import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { PatientCommonService } from './patient-common.service';
import { PatientProfileDto } from '../dtos/patient-profile.dto';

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
      division: p.division?.name ?? null,
      district: p.district?.name ?? null,
      address: p.address,
      addressBN: p.addressBN,
    };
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
