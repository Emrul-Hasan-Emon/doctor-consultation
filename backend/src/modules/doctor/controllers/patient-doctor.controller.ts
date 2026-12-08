import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { PatientGuard } from '../../auth/guards/patient.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  PatientDoctorBrowseQueryDto,
  PatientDoctorDto,
  PatientDoctorPageDto,
} from '../dtos/patient-doctor.dto';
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

  @Get('browse')
  @ApiOperation({
    summary: 'My doctors as an endless list, with search and speciality filter',
    description: 'Cursor paging: send nextCursor of the last answer as cursor.',
  })
  @ApiOkResponse({ type: PatientDoctorPageDto })
  browse(
    @Actor() actor: AuthActor,
    @Query() query: PatientDoctorBrowseQueryDto,
  ) {
    return this.service.browse(actor, query);
  }

  @Get('current')
  @ApiOperation({ summary: 'The doctor I chose at sign in' })
  @ApiOkResponse({ type: PatientDoctorDto })
  current(@Actor() actor: AuthActor) {
    return this.service.current(actor);
  }

  @Get(':id')
  @ApiOperation({ summary: 'One of my doctors' })
  @ApiOkResponse({ type: PatientDoctorDto })
  one(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.detail(actor, id);
  }
}
