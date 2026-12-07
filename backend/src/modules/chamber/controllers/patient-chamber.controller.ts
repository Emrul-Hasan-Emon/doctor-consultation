import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { PatientGuard } from '../../auth/guards/patient.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { PatientChamberDto } from '../dtos/patient-chamber.dto';
import { PatientChamberService } from '../services/patient-chamber.service';

@ApiTags('Patient / Chambers')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/chamber')
export class PatientChamberController {
  constructor(private readonly service: PatientChamberService) {}

  @Get()
  @ApiOperation({ summary: 'Chambers of the doctor I chose' })
  @ApiOkResponse({ type: [PatientChamberDto] })
  list(@Actor() actor: AuthActor) {
    return this.service.list(actor);
  }
}
