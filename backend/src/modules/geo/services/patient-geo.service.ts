import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { GeoParentQueryDto } from '../dtos/geo.dto';
import { GeoLevel } from '../utils/geo-level';
import { GeoCommonService } from './geo-common.service';

@Injectable()
export class PatientGeoService {
  constructor(
    private readonly db: DatabaseService,
    private readonly common: GeoCommonService,
  ) {}

  options(level: GeoLevel, query: GeoParentQueryDto) {
    return this.common.options(this.db.manager, level, query);
  }
}
