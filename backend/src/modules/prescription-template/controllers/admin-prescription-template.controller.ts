import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  IMAGE_BODY,
  ImageUpload,
} from '../../shared/upload/image-upload.interceptor';
import {
  CopyPrescriptionTemplateDto,
  SavePrescriptionTemplateDto,
  TemplateBackgroundQueryDto,
  TemplateScopeQueryDto,
} from '../dtos/prescription-template.dto';
import { AdminPrescriptionTemplateService } from '../services/admin-prescription-template.service';

@ApiTags('Admin / Prescription template')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/prescription-template/:doctorId')
export class AdminPrescriptionTemplateController {
  constructor(private readonly service: AdminPrescriptionTemplateService) {}

  @Get()
  @ApiOperation({ summary: 'The design in use for a doctor or chamber' })
  get(
    @Param('doctorId', ParseIntPipe) doctorId: number,
    @Query() query: TemplateScopeQueryDto,
  ) {
    return this.service.get(doctorId, query.chamberId ?? null);
  }

  @Put()
  @ApiOperation({ summary: 'Save the design as a new version' })
  save(
    @Param('doctorId', ParseIntPipe) doctorId: number,
    @Query() query: TemplateScopeQueryDto,
    @Body() dto: SavePrescriptionTemplateDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.save(doctorId, query.chamberId ?? null, dto, actor);
  }

  @Delete()
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove the design of this doctor or chamber' })
  @ApiNoContentResponse()
  remove(
    @Param('doctorId', ParseIntPipe) doctorId: number,
    @Query() query: TemplateScopeQueryDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.remove(doctorId, query.chamberId ?? null, actor);
  }

  @Post('copy')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Take over another design' })
  copy(
    @Param('doctorId', ParseIntPipe) doctorId: number,
    @Query() query: TemplateScopeQueryDto,
    @Body() dto: CopyPrescriptionTemplateDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.copy(doctorId, query.chamberId ?? null, dto, actor);
  }

  @Post('background')
  @UseInterceptors(ImageUpload())
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY)
  @ApiOperation({ summary: 'Upload a page background (private)' })
  setBackground(
    @Param('doctorId', ParseIntPipe) doctorId: number,
    @Query() query: TemplateBackgroundQueryDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Actor() actor: AuthActor,
  ) {
    return this.service.setBackground(
      doctorId,
      query.chamberId ?? null,
      query.page,
      file,
      actor,
    );
  }

  @Delete('background')
  @ApiOperation({ summary: 'Stop using a page background' })
  removeBackground(
    @Param('doctorId', ParseIntPipe) doctorId: number,
    @Query() query: TemplateBackgroundQueryDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.removeBackground(
      doctorId,
      query.chamberId ?? null,
      query.page,
      actor,
    );
  }
}
