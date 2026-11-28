import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';

@Injectable()
export class PatientGeoService {
  constructor(private readonly db: DatabaseService) {}
}
