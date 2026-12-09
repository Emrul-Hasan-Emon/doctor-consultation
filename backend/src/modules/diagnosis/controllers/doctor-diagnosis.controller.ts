import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import { DoctorGuard } from '../../auth/guards/doctor.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { SaveDiagnosisDto } from '../dtos/diagnosis.dto';
import {
  DrugHistoryDto,
  FamilyHistoryDto,
  HistoryType,
  MenstrualHistoryDto,
  PastIllnessDto,
  VitalsDto,
} from '../dtos/history.dto';
import { SaveItemDto, SavedItemQueryDto } from '../dtos/saved-item.dto';
import { DoctorDiagnosisService } from '../services/doctor-diagnosis.service';
import { DoctorHistoryService } from '../services/doctor-history.service';
import { DoctorPrescriptionPdfService } from '../services/doctor-prescription-pdf.service';
import { DoctorSavedItemService } from '../services/doctor-saved-item.service';

// The guard only lets doctors and their staff in, so doctorId is always set.
const own = (actor: AuthActor) => actor.doctorId as number;
const Id = () => Param('id', ParseIntPipe);

@ApiTags('Doctor / Prescription')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/diagnosis')
export class DoctorDiagnosisController {
  constructor(
    private readonly service: DoctorDiagnosisService,
    private readonly history: DoctorHistoryService,
    private readonly saved: DoctorSavedItemService,
    private readonly pdfs: DoctorPrescriptionPdfService,
  ) {}

  @Get('saved')
  @ApiOperation({ summary: 'Own saved complaints, diagnoses, tests, advice' })
  savedItems(@Actor() actor: AuthActor, @Query() query: SavedItemQueryDto) {
    return this.saved.list(own(actor), query);
  }

  @Post('saved')
  saveItem(@Actor() actor: AuthActor, @Body() dto: SaveItemDto) {
    return this.saved.save(own(actor), dto);
  }

  @Delete('saved/:id')
  @HttpCode(204)
  removeItem(@Actor() actor: AuthActor, @Id() id: number) {
    return this.saved.remove(own(actor), id);
  }

  @Post('appointment/:id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Open the prescription, creating the draft' })
  open(@Actor() actor: AuthActor, @Id() id: number) {
    return this.service.open(own(actor), id);
  }

  @Get('appointment/:id')
  @ApiOperation({ summary: 'Read the prescription of an appointment' })
  byAppointment(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Query('sequence', new ParseIntPipe({ optional: true }))
    sequence?: number,
  ) {
    return this.service.byAppointment(own(actor), id, sequence);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Save the whole draft' })
  save(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Body() dto: SaveDiagnosisDto,
  ) {
    return this.service.save(own(actor), id, dto);
  }

  // Staff may prepare a draft; only the doctor signs it off.
  @UseGuards(DoctorGuard)
  @Post(':id/complete')
  @HttpCode(200)
  @ApiOperation({ summary: 'Complete the prescription and the visit' })
  async complete(@Actor() actor: AuthActor, @Id() id: number) {
    const done = await this.service.complete(actor, own(actor), id);
    this.pdfs.prepare(own(actor), id);
    return done;
  }

  @Post(':id/pdf')
  @HttpCode(200)
  @ApiOperation({ summary: 'Short-lived link to the PDF, made if missing' })
  pdf(@Actor() actor: AuthActor, @Id() id: number) {
    return this.pdfs.link(own(actor), id);
  }

  @Get(':id/past')
  @ApiOperation({ summary: 'Earlier history and prescriptions of the patient' })
  past(@Actor() actor: AuthActor, @Id() id: number) {
    return this.history.past(own(actor), id);
  }

  @Post(':id/vitals')
  vitals(@Actor() actor: AuthActor, @Id() id: number, @Body() dto: VitalsDto) {
    return this.history.add(own(actor), id, HistoryType.VITALS, dto);
  }

  @Post(':id/past-illness')
  pastIllness(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Body() dto: PastIllnessDto,
  ) {
    return this.history.add(own(actor), id, HistoryType.PAST_ILLNESS, dto);
  }

  @Post(':id/drug-history')
  drugHistory(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Body() dto: DrugHistoryDto,
  ) {
    return this.history.add(own(actor), id, HistoryType.DRUG, dto);
  }

  @Post(':id/family-history')
  familyHistory(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Body() dto: FamilyHistoryDto,
  ) {
    return this.history.add(own(actor), id, HistoryType.FAMILY, dto);
  }

  @Post(':id/menstrual-history')
  menstrualHistory(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Body() dto: MenstrualHistoryDto,
  ) {
    return this.history.add(own(actor), id, HistoryType.MENSTRUAL, dto);
  }

  @Delete(':id/:type/:rowId')
  @HttpCode(204)
  removeHistory(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Param('type', new ParseEnumPipe(HistoryType)) type: HistoryType,
    @Param('rowId', ParseIntPipe) rowId: number,
  ) {
    return this.history.remove(own(actor), id, type, rowId);
  }
}
