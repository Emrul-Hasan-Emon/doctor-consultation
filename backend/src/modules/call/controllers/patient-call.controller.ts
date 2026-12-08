import {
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
import { PatientGuard } from '../../auth/guards/patient.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { CallJoinDto, CallSessionDto, IncomingCallDto } from '../dtos/call.dto';
import { CallService } from '../services/call.service';

const Id = () => Param('id', ParseIntPipe);

@ApiTags('Patient / Online calls')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/call')
export class PatientCallController {
  constructor(private readonly calls: CallService) {}

  @Get('incoming')
  @ApiOperation({
    summary: 'Calls ringing for me now',
    description: 'Ask every few seconds while the app is open.',
  })
  @ApiOkResponse({ type: [IncomingCallDto] })
  incoming(@Actor() actor: AuthActor) {
    return this.calls.incoming(actor);
  }

  @Post(':id/answer')
  @HttpCode(200)
  @ApiOperation({ summary: 'Pick up, and get the way into the room' })
  @ApiOkResponse({ type: CallJoinDto })
  answer(@Actor() actor: AuthActor, @Id() id: number) {
    return this.calls.answer(actor, id);
  }

  @Post(':id/reject')
  @HttpCode(200)
  @ApiOperation({ summary: 'Turn the call down' })
  @ApiOkResponse({ type: CallSessionDto })
  reject(@Actor() actor: AuthActor, @Id() id: number) {
    return this.calls.reject(actor, id);
  }

  @Post(':id/end')
  @HttpCode(200)
  @ApiOperation({ summary: 'Hang up a call that is on' })
  @ApiOkResponse({ type: CallSessionDto })
  end(@Actor() actor: AuthActor, @Id() id: number) {
    return this.calls.end(actor, ActorType.PATIENT, id);
  }

  @Post(':id/token')
  @HttpCode(200)
  @ApiOperation({ summary: 'A new way into a call that is on, after a drop' })
  @ApiOkResponse({ type: CallJoinDto })
  rejoin(@Actor() actor: AuthActor, @Id() id: number) {
    return this.calls.rejoin(actor, ActorType.PATIENT, id);
  }
}
