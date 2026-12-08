import {
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { PatientRequestQueryDto } from '../dtos/patient-request.dto';
import { PatientRequestService } from '../services/patient-request.service';

@ApiTags('Doctor / Patient requests')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/patient-request')
export class DoctorPatientRequestController {
  constructor(private readonly service: PatientRequestService) {}

  @Get()
  @ApiOperation({ summary: 'Patients who asked to join you' })
  list(@Actor() actor: AuthActor, @Query() query: PatientRequestQueryDto) {
    return this.service.list(query, actor.doctorId as number);
  }

  @Post(':id/approve')
  @HttpCode(204)
  approve(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.approve(id, actor, actor.doctorId as number);
  }

  @Post(':id/reject')
  @HttpCode(204)
  reject(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.reject(id, actor, actor.doctorId as number);
  }
}
