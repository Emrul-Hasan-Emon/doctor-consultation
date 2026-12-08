import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { PatientGuard } from '../../auth/guards/patient.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { PatientSpecialityService } from '../services/patient-speciality.service';

@ApiTags('Patient / Specialities')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/speciality')
export class PatientSpecialityController {
  constructor(private readonly service: PatientSpecialityService) {}

  @Get('mine')
  @ApiOperation({ summary: 'Specialities of my doctors, for a filter' })
  mine(@Actor() actor: AuthActor) {
    return this.service.ofMyDoctors(actor);
  }
}
