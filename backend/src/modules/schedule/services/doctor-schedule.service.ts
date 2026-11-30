import { Injectable } from '@nestjs/common';
import type { AuthActor } from '../../auth/types/auth-actor';
import { CreateOffDateDto } from '../dtos/create-off-date.dto';
import {
  CreatedOffDateDto,
  DoctorScheduleOverviewDto,
} from '../dtos/schedule-response.dto';
import { ScheduleCommonService } from './schedule-common.service';

@Injectable()
export class DoctorScheduleService {
  constructor(private readonly common: ScheduleCommonService) {}

  overview(doctorId: number): Promise<DoctorScheduleOverviewDto> {
    return this.common.doctorOverview(doctorId);
  }

  createOffDate(
    actor: AuthActor,
    doctorId: number,
    dto: CreateOffDateDto,
  ): Promise<CreatedOffDateDto> {
    return this.common.createOffDate(actor, doctorId, dto);
  }

  removeOffDate(actor: AuthActor, doctorId: number, id: number): Promise<void> {
    return this.common.removeOffDate(actor, doctorId, id);
  }
}
