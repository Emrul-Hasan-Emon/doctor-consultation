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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import {
  IMAGE_BODY,
  ImageUpload,
} from '../../shared/upload/image-upload.interceptor';
import {
  CreateDoctorDto,
  DoctorListItemDto,
  DoctorListQueryDto,
  DoctorOptionDto,
  DoctorOptionsQueryDto,
  DoctorPatientItemDto,
  DoctorResponseDto,
  UpdateDoctorDto,
} from '../dtos/admin-doctor.dto';
import { ResetPasswordDto } from '../dtos/reset-password.dto';
import { AdminDoctorService } from '../services/admin-doctor.service';

@ApiTags('Admin / Doctor')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/doctor')
export class AdminDoctorController {
  constructor(private readonly service: AdminDoctorService) {}

  @Get()
  @ApiOperation({ summary: 'List doctors' })
  @ApiPaginatedResponse(DoctorListItemDto)
  list(@Query() query: DoctorListQueryDto) {
    return this.service.list(query);
  }

  @Get('options')
  @ApiOperation({ summary: 'Active doctors for pickers (max 50)' })
  @ApiOkResponse({ type: [DoctorOptionDto] })
  options(@Query() query: DoctorOptionsQueryDto) {
    return this.service.options(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a doctor' })
  @ApiOkResponse({ type: DoctorResponseDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a doctor with a login account' })
  @ApiCreatedResponse({ type: DoctorResponseDto })
  create(@Body() dto: CreateDoctorDto, @Actor() actor: AuthActor) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a doctor' })
  @ApiOkResponse({ type: DoctorResponseDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDoctorDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.update(id, dto, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Delete a doctor with their chambers and staff',
  })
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

  @Post(':id/access-key')
  @HttpCode(200)
  @ApiOperation({ summary: 'Make a new key; the old one stops working' })
  newAccessKey(
    @Param('id', ParseIntPipe) id: number,
    @Actor() actor: AuthActor,
  ) {
    return this.service.regenerateAccessKey(id, actor);
  }

  @Post(':id/profile-pic')
  @UseInterceptors(ImageUpload())
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY)
  @ApiOperation({ summary: 'Upload or replace the profile picture' })
  @ApiOkResponse({ type: DoctorResponseDto })
  setProfilePic(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Actor() actor: AuthActor,
  ) {
    return this.service.setImage(id, 'profilePic', file, actor);
  }

  @Delete(':id/profile-pic')
  @ApiOkResponse({ type: DoctorResponseDto })
  removeProfilePic(
    @Param('id', ParseIntPipe) id: number,
    @Actor() actor: AuthActor,
  ) {
    return this.service.removeImage(id, 'profilePic', actor);
  }

  @Post(':id/signature')
  @UseInterceptors(ImageUpload())
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY)
  @ApiOperation({ summary: 'Upload or replace the signature (private)' })
  @ApiOkResponse({ type: DoctorResponseDto })
  setSignature(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Actor() actor: AuthActor,
  ) {
    return this.service.setImage(id, 'signature', file, actor);
  }

  @Delete(':id/signature')
  @ApiOkResponse({ type: DoctorResponseDto })
  removeSignature(
    @Param('id', ParseIntPipe) id: number,
    @Actor() actor: AuthActor,
  ) {
    return this.service.removeImage(id, 'signature', actor);
  }

  @Get(':id/patients')
  @ApiOperation({ summary: "List a doctor's active patients" })
  @ApiPaginatedResponse(DoctorPatientItemDto)
  listPatients(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: PaginationQueryDto,
  ) {
    return this.service.listPatients(id, query);
  }
}
