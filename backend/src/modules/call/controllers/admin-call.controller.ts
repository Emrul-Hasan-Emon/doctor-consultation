import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { Actor } from '../../auth/decorators/actor.decorator';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import {
  AdminCallItemDto,
  AdminCallListQueryDto,
  CallOverviewDto,
} from '../dtos/admin-call.dto';
import { CallLogDto } from '../dtos/call.dto';
import { AdminCallService } from '../services/admin-call.service';
import { CallLogService } from '../services/call-log.service';

@ApiTags('Admin / Online calls')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/call')
export class AdminCallController {
  constructor(
    private readonly log: CallLogService,
    private readonly admin: AdminCallService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'All calls, newest first' })
  @ApiPaginatedResponse(AdminCallItemDto)
  list(@Query() query: AdminCallListQueryDto) {
    return this.admin.list(query);
  }

  @Get('overview')
  @ApiOperation({ summary: "Live calls and today's totals" })
  @ApiOkResponse({ type: CallOverviewDto })
  overview() {
    return this.admin.overview();
  }

  @Post(':id/end')
  @ApiOperation({ summary: 'End a call that is stuck ringing or in progress' })
  @ApiOkResponse({ type: AdminCallItemDto })
  end(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.admin.forceEnd(id, actor);
  }

  @Get('appointment/:appointmentId')
  @ApiOperation({
    summary: 'Every call attempt of an appointment, with totals',
  })
  @ApiOkResponse({ type: CallLogDto })
  history(@Param('appointmentId', ParseIntPipe) appointmentId: number) {
    return this.log.forAppointment(appointmentId);
  }
}
