import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { MedicalDocument } from '../../../database/entities';
import { ActorType, DocumentKind } from '../../../database/enums';
import { detectImage } from '../../shared/upload/image-type';
import { UploadService } from '../../shared/upload/upload.service';
import {
  DocumentDto,
  DocumentPageDto,
  DocumentQueryDto,
  UploadDocumentDto,
} from '../dtos/medical-record.dto';

export const MAX_DOCUMENT_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_DOCUMENT_PDF_BYTES = 10 * 1024 * 1024;

/** Who is asking, and which records they may touch. */
export type Viewer =
  | { type: 'PATIENT'; patientId: number; actorId: number; name: string | null }
  | { type: 'DOCTOR'; doctorId: number; actorId: number; name: string | null }
  | { type: 'ADMIN'; actorId: number; name: string | null };

/**
 * Reports, scans and photos kept for a patient. A patient sees all of theirs; a
 * doctor only what was given for that doctor's consultations; the admin all.
 * Images up to 2 MB and PDFs up to 10 MB, and nothing else.
 */
@Injectable()
export class MedicalDocumentService {
  constructor(
    private readonly db: DatabaseService,
    private readonly uploads: UploadService,
  ) {}

  /** Image or PDF within its size limit, by what the bytes are, not the name. */
  private classify(file: Express.Multer.File | undefined) {
    if (!file) throw new BadRequestException('Choose a file');
    const isPdf = file.buffer.toString('ascii', 0, 5) === '%PDF-';
    const image = isPdf ? null : detectImage(file.buffer);
    if (!isPdf && !image) {
      throw new BadRequestException(
        'The file must be an image (JPG, PNG, WebP) or a PDF',
      );
    }
    if (isPdf) {
      if (file.size > MAX_DOCUMENT_PDF_BYTES) {
        throw new BadRequestException('A PDF must be 10 MB or smaller');
      }
      return { kind: DocumentKind.PDF, ext: 'pdf', mime: 'application/pdf' };
    }
    if (file.size > MAX_DOCUMENT_IMAGE_BYTES) {
      throw new BadRequestException('An image must be 2 MB or smaller');
    }
    return { kind: DocumentKind.IMAGE, ext: image!.ext, mime: image!.mime };
  }

  async add(
    viewer: Viewer,
    input: UploadDocumentDto,
    file: Express.Multer.File | undefined,
  ): Promise<DocumentDto> {
    const type = this.classify(file);
    const { patientId, doctorId, appointmentId } = await this.target(
      viewer,
      input,
    );
    const stored = await this.uploads.saveBytes(
      file!.buffer,
      'patientMedicalRecords',
      type.ext,
      type.mime,
    );
    const repo = this.db.medicalDocumentRepository;
    const row = await repo.save(
      repo.create({
        patientId,
        doctorId,
        appointmentId,
        kind: type.kind,
        title: input.title?.trim() || null,
        filePath: stored,
        mimeType: type.mime,
        sizeBytes: file!.size,
      }),
    );
    return (await this.toDtos([row]))[0];
  }

  /** Works out whose record it is and checks the caller may add to it. */
  private async target(viewer: Viewer, input: UploadDocumentDto) {
    let patientId: number | null = null;
    let doctorId: number | null = input.doctorId ?? null;
    let appointmentId: number | null = input.appointmentId ?? null;

    if (appointmentId !== null) {
      const a = await this.db.appointmentRepository.findOne({
        where: { id: appointmentId },
      });
      if (!a) throw new NotFoundException('Appointment not found');
      if (viewer.type === 'PATIENT' && a.patientId !== viewer.patientId) {
        throw new NotFoundException('Appointment not found');
      }
      if (viewer.type === 'DOCTOR' && a.doctorId !== viewer.doctorId) {
        throw new NotFoundException('Appointment not found');
      }
      patientId = a.patientId;
      doctorId = a.doctorId;
    }
    if (viewer.type === 'PATIENT') patientId = viewer.patientId;
    if (viewer.type === 'DOCTOR') {
      if (appointmentId === null) {
        throw new BadRequestException('Choose the appointment this is for');
      }
      doctorId = viewer.doctorId;
    }
    if (viewer.type === 'ADMIN') patientId ??= input.patientId ?? null;
    if (patientId === null) throw new BadRequestException('Choose the patient');

    if (doctorId !== null && viewer.type !== 'DOCTOR') {
      const linked = await this.db.doctorPatientRepository.findOne({
        where: { patientId, doctorId },
      });
      if (!linked && appointmentId === null) {
        throw new NotFoundException('Doctor not found');
      }
    }
    return { patientId, doctorId, appointmentId };
  }

  /** A page of documents the viewer may see, newest first. */
  async list(
    viewer: Viewer,
    query: DocumentQueryDto,
  ): Promise<DocumentPageDto> {
    const qb = this.db.medicalDocumentRepository
      .createQueryBuilder('d')
      .leftJoinAndSelect('d.doctor', 'doctor')
      .orderBy('d.id', 'DESC')
      .take(query.limit + 1);
    this.scope(qb, viewer, query);
    if (query.cursor) qb.andWhere('d.id < :cursor', { cursor: query.cursor });
    if (query.doctorId)
      qb.andWhere('d.doctorId = :doctorId', { doctorId: query.doctorId });
    if (query.appointmentId) {
      qb.andWhere('d.appointmentId = :appointmentId', {
        appointmentId: query.appointmentId,
      });
    }
    if (query.kind) qb.andWhere('d.kind = :kind', { kind: query.kind });
    const rows = await qb.getMany();
    const more = rows.length > query.limit;
    const page = more ? rows.slice(0, query.limit) : rows;
    return {
      items: await this.toDtos(page),
      nextCursor: more ? page[page.length - 1].id : null,
    };
  }

  private scope(
    qb: SelectQueryBuilder<MedicalDocument>,
    viewer: Viewer,
    query: DocumentQueryDto,
  ) {
    if (viewer.type === 'PATIENT') {
      qb.where('d.patientId = :me', { me: viewer.patientId });
      return;
    }
    if (viewer.type === 'DOCTOR') {
      // Only what was given for this doctor's own consultations.
      qb.where(
        `(d.doctorId = :me OR EXISTS (SELECT 1 FROM appointment a WHERE a.id = d."appointmentId" AND a."doctorId" = :me))`,
        { me: viewer.doctorId },
      );
      if (!query.patientId && !query.appointmentId) {
        throw new BadRequestException('Choose a patient or an appointment');
      }
    } else {
      qb.where('1 = 1');
    }
    if (query.patientId)
      qb.andWhere('d.patientId = :patientId', { patientId: query.patientId });
  }

  /** A patient removes one of their own documents, file and all. */
  async remove(patientId: number, id: number): Promise<void> {
    const row = await this.db.medicalDocumentRepository.findOne({
      where: { id, patientId },
    });
    if (!row) throw new NotFoundException('Document not found');
    await this.db.medicalDocumentRepository.softDelete(id);
    await this.uploads.remove(row.filePath);
  }

  private async toDtos(rows: MedicalDocument[]): Promise<DocumentDto[]> {
    return Promise.all(
      rows.map(async (r) => ({
        id: r.id,
        kind: r.kind,
        title: r.title,
        mimeType: r.mimeType,
        sizeBytes: r.sizeBytes,
        url: (await this.uploads.url(r.filePath)) ?? '',
        appointmentId: r.appointmentId,
        doctorId: r.doctorId,
        doctorName: r.doctor?.name ?? null,
        uploadedBy: {
          type: r.creatorType as ActorType | null,
          name: r.creatorName,
        },
        createdAt: r.createdAt,
      })),
    );
  }
}
