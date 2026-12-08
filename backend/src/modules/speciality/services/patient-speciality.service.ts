import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import type { AuthActor } from '../../auth/types/auth-actor';

@Injectable()
export class PatientSpecialityService {
  constructor(private readonly db: DatabaseService) {}

  /** The specialities of the doctors this patient is linked to, for a filter. */
  async ofMyDoctors(actor: AuthActor) {
    return this.db.manager.query<
      { id: number; name: string; nameBN: string | null }[]
    >(
      `SELECT DISTINCT s.id, s.name, s."nameBN"
         FROM speciality s
         JOIN doctor d ON s.id = ANY (d."specialityIds") AND d."deletedAt" IS NULL
         JOIN doctor_patient dp ON dp."doctorId" = d.id
        WHERE dp."patientId" = $1 AND dp."isActive" = true
          AND s."deletedAt" IS NULL
        ORDER BY s.name`,
      [actor.profileId],
    );
  }
}
