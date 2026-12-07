import { Injectable } from '@nestjs/common';
import { ActivityListQueryDto } from '../dtos/activity.dto';
import { ActivityCommonService } from './activity-common.service';

@Injectable()
export class AdminActivityService {
  constructor(private readonly common: ActivityCommonService) {}

  list(query: ActivityListQueryDto) {
    return this.common.list(query, null);
  }
}
