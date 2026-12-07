import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import { ActivityItemDto, ActivityListQueryDto } from '../dtos/activity.dto';
import { AdminActivityService } from '../services/admin-activity.service';

@ApiTags('Admin / Activity')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/activity')
export class AdminActivityController {
  constructor(private readonly service: AdminActivityService) {}

  @Get()
  @ApiOperation({
    summary:
      'Activity log, newest first: who did what and when, for every record',
  })
  @ApiPaginatedResponse(ActivityItemDto)
  list(@Query() query: ActivityListQueryDto) {
    return this.service.list(query);
  }
}
