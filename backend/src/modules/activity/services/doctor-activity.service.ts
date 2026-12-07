import { Injectable } from '@nestjs/common';
import { ActivityListQueryDto } from '../dtos/activity.dto';
import { ActivityCommonService } from './activity-common.service';

@Injectable()
export class DoctorActivityService {
  constructor(private readonly common: ActivityCommonService) {}

  /** Only what concerns the doctor; a doctorId in the query is ignored. */
  list(doctorId: number, query: ActivityListQueryDto) {
    return this.common.list({ ...query, doctorId: undefined }, doctorId);
  }
}
