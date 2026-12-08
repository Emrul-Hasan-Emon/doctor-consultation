import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ActorType } from '../../../database/enums';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorGuard } from '../../auth/guards/doctor.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  CallJoinDto,
  CallLogDto,
  CallSessionDto,
  StartCallDto,
} from '../dtos/call.dto';
import { CallLogService } from '../services/call-log.service';
import { CallService } from '../services/call.service';

const Id = (name = 'id') => Param(name, ParseIntPipe);

@ApiTags('Doctor / Online calls')
@ApiBearerAuth()
@UseGuards(DoctorGuard)
@Controller('api/doctor/call')
export class DoctorCallController {
  constructor(
    private readonly calls: CallService,
    private readonly log: CallLogService,
  ) {}

  @Post('appointment/:appointmentId')
  @HttpCode(201)
  @ApiOperation({
    summary: 'Call the patient of an online consultation that is in progress',
    description:
      'Rings the patient and returns the way into the room. Call again after a hang-up to retry.',
  })
  @ApiOkResponse({ type: CallJoinDto })
  start(
    @Actor() actor: AuthActor,
    @Id('appointmentId') appointmentId: number,
    @Body() dto: StartCallDto,
  ) {
    return this.calls.start(actor, appointmentId, dto.kind);
  }

  @Get('appointment/:appointmentId')
  @ApiOperation({
    summary: 'Every call attempt of an appointment, with totals',
  })
  @ApiOkResponse({ type: CallLogDto })
  history(
    @Actor() actor: AuthActor,
    @Id('appointmentId') appointmentId: number,
  ) {
    return this.log.forAppointment(appointmentId, actor.profileId);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @ApiOperation({ summary: 'Hang up while it is still ringing' })
  @ApiOkResponse({ type: CallSessionDto })
  cancel(@Actor() actor: AuthActor, @Id() id: number) {
    return this.calls.cancel(actor, id);
  }

  @Post(':id/end')
  @HttpCode(200)
  @ApiOperation({ summary: 'Hang up a call that is on' })
  @ApiOkResponse({ type: CallSessionDto })
  end(@Actor() actor: AuthActor, @Id() id: number) {
    return this.calls.end(actor, ActorType.DOCTOR, id);
  }

  @Post(':id/token')
  @HttpCode(200)
  @ApiOperation({ summary: 'A new way into a call that is on, after a drop' })
  @ApiOkResponse({ type: CallJoinDto })
  rejoin(@Actor() actor: AuthActor, @Id() id: number) {
    return this.calls.rejoin(actor, ActorType.DOCTOR, id);
  }
}
