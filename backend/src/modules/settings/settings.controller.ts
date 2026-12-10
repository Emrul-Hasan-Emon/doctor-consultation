import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../auth/decorators/actor.decorator';
import { AdminGuard } from '../auth/guards/admin.guard';
import { SuperAdminGuard } from '../auth/guards/super-admin.guard';
import type { AuthActor } from '../auth/types/auth-actor';
import { SettingsDto, UpdateSettingsDto } from './settings.dto';
import { SettingsService } from './settings.service';

@ApiTags('Admin / Settings')
@ApiBearerAuth()
@Controller('api/admin/settings')
export class SettingsController {
  constructor(private readonly service: SettingsService) {}

  @Get()
  @UseGuards(AdminGuard)
  @ApiOperation({ summary: 'Every setting with its current value' })
  @ApiOkResponse({ type: SettingsDto })
  get() {
    return this.service.all();
  }

  @Patch()
  @UseGuards(SuperAdminGuard)
  @ApiOperation({ summary: 'Change settings (super admin only)' })
  @ApiOkResponse({ type: SettingsDto })
  update(@Body() dto: UpdateSettingsDto, @Actor() actor: AuthActor) {
    return this.service.update(dto, actor);
  }
}
