import {
  Body,
  Controller,
  Delete,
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
import { MedicineInputDto } from '../../diagnosis/dtos/diagnosis.dto';
import { DoctorMedicineService } from '../services/doctor-medicine.service';

// The guard only lets doctors and their staff in, so doctorId is always set.
const own = (actor: AuthActor) => actor.doctorId as number;

@ApiTags('Doctor / Medicine')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/medicine')
export class DoctorMedicineController {
  constructor(private readonly service: DoctorMedicineService) {}

  @Get()
  @ApiOperation({ summary: 'Search the catalog by brand or generic name' })
  search(@Query('search') search?: string) {
    return this.service.search(search);
  }

  @Get('saved')
  @ApiOperation({ summary: 'Own medicines with their usual instructions' })
  saved(@Actor() actor: AuthActor) {
    return this.service.saved(own(actor));
  }

  @Post('saved')
  save(@Actor() actor: AuthActor, @Body() dto: MedicineInputDto) {
    return this.service.save(own(actor), dto);
  }

  @Delete('saved/:id')
  @HttpCode(204)
  remove(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.remove(own(actor), id);
  }
}
