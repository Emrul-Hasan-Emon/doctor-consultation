import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorGuard } from '../../auth/guards/doctor.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ResetPasswordDto } from '../../doctor/dtos/reset-password.dto';
import { UpdateDoctorStaffDto } from '../dtos/admin-doctor-staff.dto';
import {
  DoctorCreateStaffDto,
  DoctorStaffQueryDto,
} from '../dtos/doctor-doctor-staff.dto';
import { DoctorDoctorStaffService } from '../services/doctor-doctor-staff.service';

const own = (actor: AuthActor) => actor.doctorId as number;
const Id = () => Param('id', ParseIntPipe);

// Only the doctor: staff cannot add, change or remove staff.
@ApiTags('Doctor / Staff')
@ApiBearerAuth()
@UseGuards(DoctorGuard)
@Controller('api/doctor/doctor-staff')
export class DoctorDoctorStaffController {
  constructor(private readonly service: DoctorDoctorStaffService) {}

  @Get()
  @ApiOperation({ summary: "The doctor's staff" })
  list(@Actor() actor: AuthActor, @Query() query: DoctorStaffQueryDto) {
    return this.service.list(own(actor), query);
  }

  @Get(':id')
  get(@Actor() actor: AuthActor, @Id() id: number) {
    return this.service.get(own(actor), id);
  }

  @Post()
  create(@Actor() actor: AuthActor, @Body() dto: DoctorCreateStaffDto) {
    return this.service.create(actor, own(actor), dto);
  }

  @Patch(':id')
  update(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Body() dto: UpdateDoctorStaffDto,
  ) {
    return this.service.update(actor, own(actor), id, dto);
  }

  @Post(':id/reset-password')
  @HttpCode(204)
  resetPassword(
    @Actor() actor: AuthActor,
    @Id() id: number,
    @Body() dto: ResetPasswordDto,
  ) {
    return this.service.resetPassword(actor, own(actor), id, dto.password);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Actor() actor: AuthActor, @Id() id: number) {
    return this.service.remove(actor, own(actor), id);
  }
}
