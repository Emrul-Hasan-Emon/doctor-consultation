import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  DoctorCreatePatientDto,
  DoctorPatientDto,
  DoctorPatientListQueryDto,
  DoctorPatientPageDto,
} from '../dtos/doctor-patient.dto';
import { DoctorPatientService } from '../services/doctor-patient.service';

// No update or delete routes: doctors and staff cannot change patients.
@ApiTags('Doctor / Patient')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/patient')
export class DoctorPatientController {
  constructor(private readonly service: DoctorPatientService) {}

  @Get()
  @ApiOperation({ summary: "The doctor's patients" })
  @ApiOkResponse({ type: DoctorPatientPageDto })
  list(@Actor() actor: AuthActor, @Query() query: DoctorPatientListQueryDto) {
    return this.service.list(actor.doctorId as number, query);
  }

  @Get(':id')
  @ApiOkResponse({ type: DoctorPatientDto })
  get(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.get(actor.doctorId as number, id);
  }

  @Post()
  @ApiOperation({ summary: 'Add a new patient to your list' })
  @ApiCreatedResponse({ type: DoctorPatientDto })
  create(@Actor() actor: AuthActor, @Body() dto: DoctorCreatePatientDto) {
    return this.service.create(actor, actor.doctorId as number, dto);
  }
}
