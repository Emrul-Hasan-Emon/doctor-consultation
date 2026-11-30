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
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import { GeoParentQueryDto } from '../dtos/geo.dto';
import { DoctorGeoService } from '../services/doctor-geo.service';
import { GeoLevel } from '../utils/geo-level';

@ApiTags('Doctor / Geo')
@ApiBearerAuth()
@ApiParam({ name: 'level', enum: GeoLevel })
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/geo/:level')
export class DoctorGeoController {
  constructor(private readonly service: DoctorGeoService) {}

  @Get('options')
  @ApiOperation({ summary: 'Active rows for pickers' })
  options(
    @Param('level', new ParseEnumPipe(GeoLevel)) level: GeoLevel,
    @Query() query: GeoParentQueryDto,
  ) {
    return this.service.options(level, query);
  }
}
