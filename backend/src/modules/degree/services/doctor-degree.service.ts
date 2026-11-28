import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';

@Injectable()
export class DoctorDegreeService {
  constructor(private readonly db: DatabaseService) {}
}
