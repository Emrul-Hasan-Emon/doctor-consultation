import {
  Body,
  Controller,
  Get,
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
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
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
  type: 'DOCTOR',
  doctorId: a.doctorId as number,
  actorId: a.profileId,
  name: a.name,
});

@ApiTags('Doctor / Medical documents')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/document')
export class DoctorDocumentController {
  constructor(private readonly service: MedicalDocumentService) {}

  @Get()
  @ApiOperation({
    summary: "A patient's documents given for my own consultations",
    description: 'Send patientId or appointmentId. Cursor paging.',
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
  @ApiOperation({ summary: 'Add a document to one of my appointments' })
  @ApiOkResponse({ type: DocumentDto })
  add(
    @Actor() actor: AuthActor,
    @Body() dto: UploadDocumentDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.service.add(me(actor), dto, file);
  }
}
