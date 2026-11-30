import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import { RefDto } from '../../shared/dto/ref.dto';
import { DoctorHospitalService } from '../services/doctor-hospital.service';

@ApiTags('Doctor / Hospital')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/hospital')
export class DoctorHospitalController {
  constructor(private readonly service: DoctorHospitalService) {}

  @Get('options')
  @ApiOperation({ summary: 'Active hospitals for pickers' })
  @ApiOkResponse({ type: [RefDto] })
  options() {
    return this.service.options();
  }
}
