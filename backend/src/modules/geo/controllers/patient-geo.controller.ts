import {
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { PatientGuard } from '../../auth/guards/patient.guard';
import { GeoParentQueryDto } from '../dtos/geo.dto';
import { PatientGeoService } from '../services/patient-geo.service';
import { GeoLevel } from '../utils/geo-level';

@ApiTags('Patient / Geo')
@ApiBearerAuth()
@ApiParam({ name: 'level', enum: GeoLevel })
@UseGuards(PatientGuard)
@Controller('api/patient/geo/:level')
export class PatientGeoController {
  constructor(private readonly service: PatientGeoService) {}

  @Get('options')
  @ApiOperation({ summary: 'Active rows for pickers' })
  options(
    @Param('level', new ParseEnumPipe(GeoLevel)) level: GeoLevel,
    @Query() query: GeoParentQueryDto,
  ) {
    return this.service.options(level, query);
  }
}
