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
  Put,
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
  AttachDocumentsDto,
  BagPageDto,
  BagQueryDto,
  DocumentDto,
  DocumentPageDto,
  DocumentQueryDto,
  UpdateDocumentDto,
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

  @Get('bag')
  @ApiOperation({
    summary: 'My bag: documents and prescriptions together, newest first',
    description: 'Cursor paging: send nextCursor as cursor.',
  })
  @ApiOkResponse({ type: BagPageDto })
  bag(@Actor() actor: AuthActor, @Query() query: BagQueryDto) {
    return this.service.bag(actor.profileId, query);
  }

  @Get()
  @ApiOperation({
    summary: 'My documents, newest first',
    description:
      'Cursor paging. Filter by the appointment or doctor they are shared with.',
  })
  @ApiOkResponse({ type: DocumentPageDto })
  list(@Actor() actor: AuthActor, @Query() query: DocumentQueryDto) {
    return this.service.list(me(actor), query);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        // A little more than allowed, so the service can answer with a clear message.
        fileSize: MAX_DOCUMENT_PDF_BYTES + 1024 * 1024,
        files: 1,
        fields: 6,
      },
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

  @Patch(':id')
  @ApiOperation({ summary: 'Change the title or note of a document' })
  @ApiOkResponse({ type: DocumentDto })
  update(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDocumentDto,
  ) {
    return this.service.update(actor.profileId, id, dto);
  }

  @Put('appointment/:appointmentId')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Share documents of my bag with one of my bookings',
  })
  attach(
    @Actor() actor: AuthActor,
    @Param('appointmentId', ParseIntPipe) appointmentId: number,
    @Body() dto: AttachDocumentsDto,
  ) {
    return this.service.attach(actor.profileId, appointmentId, dto.documentIds);
  }

  @Delete('appointment/:appointmentId/:documentId')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Stop sharing a document with a booking (it stays in my bag)',
  })
  detach(
    @Actor() actor: AuthActor,
    @Param('appointmentId', ParseIntPipe) appointmentId: number,
    @Param('documentId', ParseIntPipe) documentId: number,
  ) {
    return this.service.detach(actor.profileId, appointmentId, documentId);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Remove a document from my bag and from every booking',
  })
  remove(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.remove(actor.profileId, id);
  }
}
