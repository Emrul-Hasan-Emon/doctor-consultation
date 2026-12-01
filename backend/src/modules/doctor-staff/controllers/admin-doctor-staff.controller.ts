import { AdminGuard } from '../../auth/guards/admin.guard';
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
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ResetPasswordDto } from '../../doctor/dtos/reset-password.dto';
import {
  CreateDoctorStaffDto,
  DoctorStaffListQueryDto,
  DoctorStaffResponseDto,
  UpdateDoctorStaffDto,
} from '../dtos/admin-doctor-staff.dto';
import { AdminDoctorStaffService } from '../services/admin-doctor-staff.service';

@ApiTags('Admin / Doctor staff')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/doctor-staff')
export class AdminDoctorStaffController {
  constructor(private readonly service: AdminDoctorStaffService) {}

  @Get()
  @ApiOperation({ summary: 'List doctor staff' })
  @ApiPaginatedResponse(DoctorStaffResponseDto)
  list(@Query() query: DoctorStaffListQueryDto) {
    return this.service.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a doctor staff member' })
  @ApiOkResponse({ type: DoctorStaffResponseDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a doctor staff member with a login account',
  })
  @ApiCreatedResponse({ type: DoctorStaffResponseDto })
  create(@Body() dto: CreateDoctorStaffDto, @Actor() actor: AuthActor) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a doctor staff member' })
  @ApiOkResponse({ type: DoctorStaffResponseDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDoctorStaffDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.update(id, dto, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a staff member and end their access' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.remove(id, actor);
  }

  @Post(':id/reset-password')
  @HttpCode(204)
  @ApiOperation({ summary: 'Set a new password and revoke sessions' })
  @ApiNoContentResponse()
  async resetPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResetPasswordDto,
    @Actor() actor: AuthActor,
  ) {
    await this.service.resetPassword(id, dto.password, actor);
  }
}
