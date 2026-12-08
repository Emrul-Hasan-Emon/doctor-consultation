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
  PatientPrescriptionPageDto,
  PatientPrescriptionQueryDto,
} from '../dtos/patient-prescription.dto';
import { PatientDiagnosisService } from '../services/patient-diagnosis.service';

@ApiTags('Patient / Prescriptions')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/prescription')
export class PatientDiagnosisController {
  constructor(private readonly service: PatientDiagnosisService) {}

  @Get()
  @ApiOperation({
    summary: 'My completed prescriptions, newest first',
    description: 'Cursor paging. Filter by doctor or appointment.',
  })
  @ApiOkResponse({ type: PatientPrescriptionPageDto })
  list(@Actor() actor: AuthActor, @Query() query: PatientPrescriptionQueryDto) {
    return this.service.list(actor, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'One prescription in full' })
  one(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.one(actor, id);
  }

  @Post(':id/pdf')
  @HttpCode(200)
  @ApiOperation({ summary: 'Short-lived link to the PDF' })
  pdf(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.pdf(actor, id);
  }
}
