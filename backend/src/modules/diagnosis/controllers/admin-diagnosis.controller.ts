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
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { MedicineInputDto, SaveDiagnosisDto } from '../dtos/diagnosis.dto';
import {
  DrugHistoryDto,
  FamilyHistoryDto,
  HistoryType,
  MenstrualHistoryDto,
  PastIllnessDto,
  VitalsDto,
} from '../dtos/history.dto';
import { SaveItemDto, SavedItemQueryDto } from '../dtos/saved-item.dto';

/** The saved lists of one doctor, read by the admin. */
class AdminSavedItemQueryDto extends SavedItemQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  doctorId: number;
}
import { AdminDiagnosisService } from '../services/admin-diagnosis.service';

const Id = () => Param('id', ParseIntPipe);

@ApiTags('Admin / Prescription')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/diagnosis')
export class AdminDiagnosisController {
  constructor(private readonly service: AdminDiagnosisService) {}

  // The doctor's own lists, used while writing on their behalf. These come
  // before the `:id` routes so that "saved" is never read as an id.
  @Get('saved')
  @ApiOperation({ summary: "A doctor's saved complaints, tests and advice" })
  savedItems(@Query() query: AdminSavedItemQueryDto) {
    return this.service.savedItems(query.doctorId, query);
  }

  @Post('saved')
  saveItem(
    @Query('doctorId', ParseIntPipe) doctorId: number,
    @Body() dto: SaveItemDto,
  ) {
    return this.service.saveItem(doctorId, dto);
  }

  @Delete('saved/:id')
  @HttpCode(204)
  removeItem(
    @Query('doctorId', ParseIntPipe) doctorId: number,
    @Id() id: number,
  ) {
    return this.service.removeItem(doctorId, id);
  }

  @Get('medicine/catalog')
  @ApiOperation({ summary: 'Search the catalog by brand or generic name' })
  catalog(@Query('search') search?: string) {
    return this.service.searchCatalog(search);
  }

  @Get('medicine/saved')
  @ApiOperation({ summary: "A doctor's saved medicines" })
  savedMedicines(@Query('doctorId', ParseIntPipe) doctorId: number) {
    return this.service.savedMedicines(doctorId);
  }

  @Post('medicine/saved')
  saveMedicine(
    @Query('doctorId', ParseIntPipe) doctorId: number,
    @Body() dto: MedicineInputDto,
  ) {
    return this.service.saveMedicine(doctorId, dto);
  }

  @Delete('medicine/saved/:id')
  @HttpCode(204)
  removeMedicine(
    @Query('doctorId', ParseIntPipe) doctorId: number,
    @Id() id: number,
  ) {
    return this.service.removeMedicine(doctorId, id);
  }

  @Post('appointment/:id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Open the prescription, creating the first draft' })
  open(@Id() id: number) {
    return this.service.open(id);
  }

  @Get('appointment/:id')
  @ApiOperation({ summary: 'The latest prescription of an appointment' })
  byAppointment(
    @Id() id: number,
    @Query('sequence', new ParseIntPipe({ optional: true }))
    sequence?: number,
  ) {
    return this.service.byAppointment(id, sequence);
  }

  @Get('appointment/:id/all')
  @ApiOperation({ summary: 'Every prescription of an appointment' })
  all(@Id() id: number) {
    return this.service.all(id);
  }

  @Post('appointment/:id/another')
  @HttpCode(200)
  @ApiOperation({ summary: 'Start the next prescription (max 3 per visit)' })
  another(@Id() id: number) {
    return this.service.addAnother(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Save the whole draft' })
  save(@Id() id: number, @Body() dto: SaveDiagnosisDto) {
    return this.service.save(id, dto);
  }

  @Post(':id/complete')
  @HttpCode(200)
  @ApiOperation({ summary: 'Complete the prescription and the visit' })
  complete(@Actor() actor: AuthActor, @Id() id: number) {
    return this.service.complete(actor, id);
  }

  @Post(':id/pdf')
  @HttpCode(200)
  @ApiOperation({ summary: 'Short-lived link to the PDF, made if missing' })
  pdf(@Id() id: number) {
    return this.service.pdf(id);
  }

  @Get(':id/past')
  @ApiOperation({ summary: 'Earlier history and prescriptions of the patient' })
  past(@Id() id: number) {
    return this.service.past(id);
  }

  @Post(':id/vitals')
  vitals(@Id() id: number, @Body() dto: VitalsDto) {
    return this.service.addHistory(id, HistoryType.VITALS, dto);
  }

  @Post(':id/past-illness')
  pastIllness(@Id() id: number, @Body() dto: PastIllnessDto) {
    return this.service.addHistory(id, HistoryType.PAST_ILLNESS, dto);
  }

  @Post(':id/drug-history')
  drugHistory(@Id() id: number, @Body() dto: DrugHistoryDto) {
    return this.service.addHistory(id, HistoryType.DRUG, dto);
  }

  @Post(':id/family-history')
  familyHistory(@Id() id: number, @Body() dto: FamilyHistoryDto) {
    return this.service.addHistory(id, HistoryType.FAMILY, dto);
  }

  @Post(':id/menstrual-history')
  menstrualHistory(@Id() id: number, @Body() dto: MenstrualHistoryDto) {
    return this.service.addHistory(id, HistoryType.MENSTRUAL, dto);
  }

  @Delete(':id/:type/:rowId')
  @HttpCode(204)
  removeHistory(
    @Id() id: number,
    @Param('type', new ParseEnumPipe(HistoryType)) type: HistoryType,
    @Param('rowId', ParseIntPipe) rowId: number,
  ) {
    return this.service.removeHistory(id, type, rowId);
  }
}
