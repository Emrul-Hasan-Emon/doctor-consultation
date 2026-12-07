import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { toRef } from '../../shared/dto/ref.dto';
import { PatientChamberDto } from '../dtos/patient-chamber.dto';

@Injectable()
export class PatientChamberService {
  constructor(private readonly db: DatabaseService) {}

  /** Active chambers of the doctor chosen at sign in. */
  async list(actor: AuthActor): Promise<PatientChamberDto[]> {
    if (!actor.doctorId) throw new NotFoundException('Choose a doctor first');
    const rows = await this.db.chamberRepository.find({
      where: { doctorId: actor.doctorId, isActive: true },
      relations: { hospital: true },
      order: { id: 'ASC' },
    });
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      nameBN: c.nameBN,
      chamberType: c.chamberType,
      hospital: c.hospital ? toRef(c.hospital) : null,
      address: c.address,
      fee: c.fee,
      advanceBookingDays: c.advanceBookingDays,
    }));
  }
}
