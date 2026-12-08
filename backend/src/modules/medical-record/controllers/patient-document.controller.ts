import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { PatientGuard } from '../../auth/guards/patient.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  DocumentDto,
  DocumentPageDto,
  DocumentQueryDto,
  UploadDocumentDto,
} from '../dtos/medical-record.dto';
import {
  MAX_DOCUMENT_PDF_BYTES,
  MedicalDocumentService,
  type Viewer,
} from '../services/medical-document.service';

const me = (a: AuthActor): Viewer => ({
  type: 'PATIENT',
  patientId: a.profileId,
  actorId: a.profileId,
  name: a.name,
});

@ApiTags('Patient / Medical documents')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/document')
export class PatientDocumentController {
  constructor(private readonly service: MedicalDocumentService) {}

  @Get()
  @ApiOperation({
    summary: 'My documents, newest first',
    description: 'Cursor paging. Filter by doctor or appointment.',
  })
  @ApiOkResponse({ type: DocumentPageDto })
  list(@Actor() actor: AuthActor, @Query() query: DocumentQueryDto) {
    return this.service.list(me(actor), query);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { // A little more than allowed, so the service can answer with a clear message.
      fileSize: MAX_DOCUMENT_PDF_BYTES + 1024 * 1024, files: 1, fields: 6 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Add an image (up to 2 MB) or a PDF (up to 10 MB)',
  })
  @ApiOkResponse({ type: DocumentDto })
  add(
    @Actor() actor: AuthActor,
    @Body() dto: UploadDocumentDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.service.add(me(actor), dto, file);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove one of my documents' })
  remove(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.remove(actor.profileId, id);
  }
}
