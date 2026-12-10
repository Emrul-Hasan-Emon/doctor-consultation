import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../auth/decorators/actor.decorator';
import { AdminGuard } from '../auth/guards/admin.guard';
import type { AuthActor } from '../auth/types/auth-actor';
import {
  BulkCancelDto,
  BulkCancelResultDto,
  BulkSetActiveDto,
  BulkSetActiveResultDto,
} from './bulk.dto';
import { BulkService } from './bulk.service';

@ApiTags('Admin / Bulk actions')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/bulk')
export class BulkController {
  constructor(private readonly service: BulkService) {}

  @Post('cancel-day')
  @ApiOperation({
    summary: "Cancel all of a doctor's open bookings of one day",
    description: 'With dryRun it only lists what would be cancelled.',
  })
  @ApiOkResponse({ type: BulkCancelResultDto })
  cancelDay(@Body() dto: BulkCancelDto, @Actor() actor: AuthActor) {
    return this.service.cancelDay(dto, actor);
  }

  @Post('set-active')
  @ApiOperation({ summary: 'Switch up to 100 doctors or patients on or off' })
  @ApiOkResponse({ type: BulkSetActiveResultDto })
  setActive(@Body() dto: BulkSetActiveDto, @Actor() actor: AuthActor) {
    return this.service.setActive(dto, actor);
  }
}
