import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { PatientProfileDto } from '../dtos/patient-profile.dto';

/** The signed in patient's own record. */
@Injectable()
export class PatientPatientService {
  constructor(private readonly db: DatabaseService) {}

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
      division: p.division?.name ?? null,
      district: p.district?.name ?? null,
      address: p.address,
      addressBN: p.addressBN,
    };
  }
}
