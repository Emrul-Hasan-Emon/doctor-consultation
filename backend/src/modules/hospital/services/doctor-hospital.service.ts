import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { RefDto } from '../../shared/dto/ref.dto';

@Injectable()
export class DoctorHospitalService {
  constructor(private readonly db: DatabaseService) {}

  /** Active hospitals, for pickers. */
  options(): Promise<RefDto[]> {
    return this.db.hospitalRepository.find({
      select: { id: true, name: true, nameBN: true },
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }
}
