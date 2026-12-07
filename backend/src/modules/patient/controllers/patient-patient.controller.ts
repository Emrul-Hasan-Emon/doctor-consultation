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
import { PatientProfileDto } from '../dtos/patient-profile.dto';
import { PatientPatientService } from '../services/patient-patient.service';

@ApiTags('Patient / Profile')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/patient')
export class PatientPatientController {
  constructor(private readonly service: PatientPatientService) {}

  @Get('profile')
  @ApiOperation({ summary: 'My own details' })
  @ApiOkResponse({ type: PatientProfileDto })
  profile(@Actor() actor: AuthActor) {
    return this.service.profile(actor);
  }
}
