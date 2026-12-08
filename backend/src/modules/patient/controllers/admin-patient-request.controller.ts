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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { PatientRequestQueryDto } from '../dtos/patient-request.dto';
import { PatientRequestService } from '../services/patient-request.service';

@ApiTags('Admin / Patient requests')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/patient-request')
export class AdminPatientRequestController {
  constructor(private readonly service: PatientRequestService) {}

  @Get()
  @ApiOperation({ summary: 'Patients who asked to join a doctor' })
  list(@Query() query: PatientRequestQueryDto) {
    return this.service.list(query);
  }

  @Post(':id/approve')
  @HttpCode(204)
  approve(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.approve(id, actor);
  }

  @Post(':id/reject')
  @HttpCode(204)
  reject(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.reject(id, actor);
  }
}
