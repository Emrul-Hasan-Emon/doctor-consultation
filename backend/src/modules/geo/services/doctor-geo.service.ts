import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';

@Injectable()
export class DoctorGeoService {
  constructor(private readonly db: DatabaseService) {}
}
