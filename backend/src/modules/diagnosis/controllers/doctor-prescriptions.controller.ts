import {
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { DoctorDiagnosisService } from '../services/doctor-diagnosis.service';

/** More than one prescription for the same visit. */
@ApiTags('Doctor / Prescription')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/diagnosis')
export class DoctorPrescriptionsController {
  constructor(private readonly service: DoctorDiagnosisService) {}

  @Get('appointment/:id/all')
  @ApiOperation({ summary: 'Every prescription of an appointment' })
  all(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.listForAppointment(actor.doctorId as number, id);
  }

  @Post('appointment/:id/another')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Start the next prescription once the last is completed (max 3)',
  })
  another(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.addAnother(actor.doctorId as number, id);
  }
}
