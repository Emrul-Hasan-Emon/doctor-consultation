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
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import { RefDto } from '../../shared/dto/ref.dto';
import {
  IMAGE_BODY,
  ImageUpload,
} from '../../shared/upload/image-upload.interceptor';
import {
  CreateHospitalDto,
  HospitalDto,
  HospitalListQueryDto,
  UpdateHospitalDto,
} from '../dtos/hospital.dto';
import { AdminHospitalService } from '../services/admin-hospital.service';

@ApiTags('Admin / Hospital')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/hospital')
export class AdminHospitalController {
  constructor(private readonly service: AdminHospitalService) {}

  @Get()
  @ApiOperation({ summary: 'List hospitals' })
  @ApiPaginatedResponse(HospitalDto)
  list(@Query() query: HospitalListQueryDto) {
    return this.service.list(query);
  }

  @Get('options')
  @ApiOperation({ summary: 'All active hospitals as short refs' })
  @ApiOkResponse({ type: [RefDto] })
  options() {
    return this.service.options();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a hospital' })
  @ApiOkResponse({ type: HospitalDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a hospital' })
  @ApiCreatedResponse({ type: HospitalDto })
  create(@Body() dto: CreateHospitalDto, @Actor() actor: AuthActor) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a hospital' })
  @ApiOkResponse({ type: HospitalDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateHospitalDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.update(id, dto, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete (409 while in use)' })
  remove(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.remove(id, actor);
  }

  @Post(':id/logo')
  @UseInterceptors(ImageUpload())
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY)
  @ApiOperation({ summary: 'Upload or replace the logo' })
  @ApiOkResponse({ type: HospitalDto })
  setLogo(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Actor() actor: AuthActor,
  ) {
    return this.service.setLogo(id, file, actor);
  }

  @Delete(':id/logo')
  @ApiOperation({ summary: 'Remove the logo' })
  @ApiOkResponse({ type: HospitalDto })
  removeLogo(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.removeLogo(id, actor);
  }
}
