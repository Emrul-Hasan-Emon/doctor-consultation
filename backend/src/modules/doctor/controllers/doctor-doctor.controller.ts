import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { DoctorProfileDto } from '../dtos/doctor-profile.dto';
import { DoctorDoctorService } from '../services/doctor-doctor.service';

@ApiTags('Doctor / Profile')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/doctor')
export class DoctorDoctorController {
  constructor(private readonly service: DoctorDoctorService) {}

  @Get('profile')
  @ApiOperation({ summary: "The signed in doctor's profile" })
  @ApiOkResponse({ type: DoctorProfileDto })
  profile(@Actor() actor: AuthActor) {
    return this.service.profile(actor.doctorId as number);
  }
}
