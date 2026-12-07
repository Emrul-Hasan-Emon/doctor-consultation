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
import { PatientDoctorDto } from '../dtos/patient-doctor.dto';
import { PatientDoctorService } from '../services/patient-doctor.service';

@ApiTags('Patient / Doctors')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/doctor')
export class PatientDoctorController {
  constructor(private readonly service: PatientDoctorService) {}

  @Get()
  @ApiOperation({ summary: 'The doctors I can book with' })
  @ApiOkResponse({ type: [PatientDoctorDto] })
  list(@Actor() actor: AuthActor) {
    return this.service.list(actor);
  }

  @Get('current')
  @ApiOperation({ summary: 'The doctor I chose at sign in' })
  @ApiOkResponse({ type: PatientDoctorDto })
  current(@Actor() actor: AuthActor) {
    return this.service.current(actor);
  }
}
