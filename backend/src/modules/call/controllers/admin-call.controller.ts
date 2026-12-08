import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { CallLogDto } from '../dtos/call.dto';
import { CallLogService } from '../services/call-log.service';

@ApiTags('Admin / Online calls')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/call')
export class AdminCallController {
  constructor(private readonly log: CallLogService) {}

  @Get('appointment/:appointmentId')
  @ApiOperation({
    summary: 'Every call attempt of an appointment, with totals',
  })
  @ApiOkResponse({ type: CallLogDto })
  history(@Param('appointmentId', ParseIntPipe) appointmentId: number) {
    return this.log.forAppointment(appointmentId);
  }
}
