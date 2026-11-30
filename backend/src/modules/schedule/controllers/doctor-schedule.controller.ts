import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { CreateOffDateDto } from '../dtos/create-off-date.dto';
import {
  CreatedOffDateDto,
  DoctorScheduleOverviewDto,
} from '../dtos/schedule-response.dto';
import { DoctorScheduleService } from '../services/doctor-schedule.service';

@ApiTags('Doctor / Schedule')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/schedule')
export class DoctorScheduleController {
  constructor(private readonly service: DoctorScheduleService) {}

  @Get()
  @ApiOperation({ summary: 'Own week and upcoming days off' })
  @ApiOkResponse({ type: DoctorScheduleOverviewDto })
  overview(@Actor() actor: AuthActor) {
    return this.service.overview(actor.doctorId as number);
  }

  @Post('off-dates')
  @ApiOperation({
    summary: 'Take a day off, optionally cancelling its appointments',
  })
  @ApiCreatedResponse({ type: CreatedOffDateDto })
  createOffDate(@Actor() actor: AuthActor, @Body() dto: CreateOffDateDto) {
    return this.service.createOffDate(actor, actor.doctorId as number, dto);
  }

  @Delete('off-dates/:id')
  @HttpCode(204)
  @ApiNoContentResponse()
  removeOffDate(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.removeOffDate(actor, actor.doctorId as number, id);
  }
}
