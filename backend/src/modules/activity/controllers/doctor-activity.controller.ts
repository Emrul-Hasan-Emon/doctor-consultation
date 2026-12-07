import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import { ActivityItemDto, ActivityListQueryDto } from '../dtos/activity.dto';
import { DoctorActivityService } from '../services/doctor-activity.service';

@ApiTags('Doctor / Activity')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/activity')
export class DoctorActivityController {
  constructor(private readonly service: DoctorActivityService) {}

  @Get()
  @ApiOperation({
    summary:
      "Activity log of the doctor: own and staff actions, work done for the doctor, and the doctor's appointments",
  })
  @ApiPaginatedResponse(ActivityItemDto)
  list(@Query() query: ActivityListQueryDto, @Actor() actor: AuthActor) {
    // The guard only lets doctors and their staff in, so doctorId is set.
    return this.service.list(actor.doctorId as number, query);
  }
}
