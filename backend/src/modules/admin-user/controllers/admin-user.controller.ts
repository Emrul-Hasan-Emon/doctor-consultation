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
import { SuperAdminGuard } from '../../auth/guards/super-admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import {
  AdminUserDto,
  AdminUserListQueryDto,
  CreateAdminUserDto,
  ResetAdminPasswordDto,
  UpdateAdminUserDto,
} from '../dtos/admin-user.dto';
import { AdminUserService } from '../services/admin-user.service';

@ApiTags('Admin / Admin accounts')
@ApiBearerAuth()
@UseGuards(SuperAdminGuard)
@Controller('api/admin/admin-user')
export class AdminUserController {
  constructor(private readonly service: AdminUserService) {}

  @Get()
  @ApiOperation({ summary: 'List admin accounts (super admin only)' })
  @ApiPaginatedResponse(AdminUserDto)
  list(@Query() query: AdminUserListQueryDto) {
    return this.service.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: AdminUserDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create an admin account' })
  @ApiCreatedResponse({ type: AdminUserDto })
  create(@Body() dto: CreateAdminUserDto, @Actor() actor: AuthActor) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      'Edit an admin: name, contact, role, or switch the account on or off',
  })
  @ApiOkResponse({ type: AdminUserDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAdminUserDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.update(id, dto, actor);
  }

  @Post(':id/reset-password')
  @HttpCode(204)
  @ApiOperation({ summary: 'Set a new password and end their sessions' })
  @ApiNoContentResponse()
  async resetPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResetAdminPasswordDto,
    @Actor() actor: AuthActor,
  ) {
    await this.service.resetPassword(id, dto.password, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete an admin account' })
  @ApiNoContentResponse()
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Actor() actor: AuthActor,
  ) {
    await this.service.remove(id, actor);
  }
}
