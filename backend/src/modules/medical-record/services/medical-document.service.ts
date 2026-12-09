import { createHash } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { In, SelectQueryBuilder } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import {
  AppointmentDocument,
  MedicalDocument,
} from '../../../database/entities';
import {
  ActorType,
  DiagnosisStatus,
  DocumentKind,
} from '../../../database/enums';
import { detectImage } from '../../shared/upload/image-type';
import { UploadService } from '../../shared/upload/upload.service';
import {
  BagItemDto,
  BagPageDto,
  BagQueryDto,
  DocumentBookingDto,
  DocumentDto,
  DocumentPageDto,
  DocumentQueryDto,
  UpdateDocumentDto,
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
 * The patient's bag of reports, scans and photos. A document is kept once and
 * shared with bookings. A patient sees all of theirs; a doctor only what is
 * shared with that doctor's own bookings; the admin all. Images up to 2 MB and
 * PDFs up to 10 MB, and nothing else. Nothing is hard-deleted.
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

  /**
   * Puts a file in the patient's bag (reusing the same file if it is already
   * there) and, with `appointmentId`, shares it with that booking.
   */
  async add(
    viewer: Viewer,
    input: UploadDocumentDto,
    file: Express.Multer.File | undefined,
  ): Promise<DocumentDto> {
    const type = this.classify(file);
    const { patientId, appointmentId } = await this.target(viewer, input);
    const hash = createHash('sha256').update(file!.buffer).digest('hex');
    const repo = this.db.medicalDocumentRepository;
    let row = await repo.findOne({ where: { patientId, contentHash: hash } });
    const duplicate = !!row;
    if (!row) {
      const stored = await this.uploads.saveBytes(
        file!.buffer,
        'patientMedicalRecords',
        type.ext,
        type.mime,
      );
      row = await repo.save(
        repo.create({
          patientId,
          kind: type.kind,
          title: input.title?.trim() || null,
          description: input.description?.trim() || null,
          contentHash: hash,
          filePath: stored,
          mimeType: type.mime,
          sizeBytes: file!.size,
        }),
      );
    }
    if (appointmentId !== null) await this.link(appointmentId, [row.id]);
    const [dto] = await this.toDtos([row], viewer);
    return duplicate ? { ...dto, duplicate: true } : dto;
  }

  /** Works out whose bag it is and checks the caller may add to it. */
  private async target(viewer: Viewer, input: UploadDocumentDto) {
    let patientId: number | null = null;
    const appointmentId: number | null = input.appointmentId ?? null;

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
    }
    if (viewer.type === 'PATIENT') patientId = viewer.patientId;
    if (viewer.type === 'DOCTOR' && appointmentId === null) {
      throw new BadRequestException('Choose the appointment this is for');
    }
    if (viewer.type === 'ADMIN') patientId ??= input.patientId ?? null;
    if (patientId === null) throw new BadRequestException('Choose the patient');
    return { patientId, appointmentId };
  }

  /** Shares documents with a booking; the ones already shared stay as they are. */
  private async link(appointmentId: number, documentIds: number[]) {
    const repo = this.db.appointmentDocumentRepository;
    const have = await repo.find({
      where: { appointmentId, documentId: In(documentIds) },
    });
    const taken = new Set(have.map((l) => l.documentId));
    const fresh = documentIds.filter((id) => !taken.has(id));
    if (fresh.length) {
      await repo.save(
        fresh.map((documentId) => repo.create({ appointmentId, documentId })),
      );
    }
  }

  /** The patient shares documents of their own bag with one of their bookings. */
  async attach(
    patientId: number,
    appointmentId: number,
    documentIds: number[],
  ): Promise<void> {
    const a = await this.db.appointmentRepository.findOne({
      where: { id: appointmentId, patientId },
    });
    if (!a) throw new NotFoundException('Appointment not found');
    const own = await this.db.medicalDocumentRepository.count({
      where: { id: In(documentIds), patientId },
    });
    if (own !== new Set(documentIds).size) {
      throw new NotFoundException('Document not found');
    }
    await this.link(appointmentId, documentIds);
  }

  /** Stops sharing a document with a booking; it stays in the bag. */
  async detach(
    patientId: number,
    appointmentId: number,
    documentId: number,
  ): Promise<void> {
    const link = await this.db.appointmentDocumentRepository
      .createQueryBuilder('l')
      .innerJoin('l.appointment', 'a')
      .innerJoin('l.document', 'd')
      .where('l.appointmentId = :appointmentId', { appointmentId })
      .andWhere('l.documentId = :documentId', { documentId })
      .andWhere('a.patientId = :patientId', { patientId })
      .andWhere('d.patientId = :patientId', { patientId })
      .getOne();
    if (!link) throw new NotFoundException('Document not found');
    await this.db.appointmentDocumentRepository.softDelete(link.id);
  }

  /** The patient changes the title or note of a document in their bag. */
  async update(
    patientId: number,
    id: number,
    dto: UpdateDocumentDto,
  ): Promise<DocumentDto> {
    const repo = this.db.medicalDocumentRepository;
    const row = await repo.findOne({ where: { id, patientId } });
    if (!row) throw new NotFoundException('Document not found');
    if (dto.title !== undefined) row.title = dto.title.trim() || null;
    if (dto.description !== undefined) {
      row.description = dto.description.trim() || null;
    }
    await repo.save(row);
    const viewer: Viewer = {
      type: 'PATIENT',
      patientId,
      actorId: patientId,
      name: null,
    };
    return (await this.toDtos([row], viewer))[0];
  }

  /** A page of documents the viewer may see, newest first. */
  async list(
    viewer: Viewer,
    query: DocumentQueryDto,
  ): Promise<DocumentPageDto> {
    const qb = this.db.medicalDocumentRepository
      .createQueryBuilder('d')
      .orderBy('d.id', 'DESC')
      .take(query.limit + 1);
    this.scope(qb, viewer, query);
    if (query.cursor) qb.andWhere('d.id < :cursor', { cursor: query.cursor });
    if (query.doctorId) {
      qb.andWhere(
        `EXISTS (SELECT 1 FROM appointment_document l JOIN appointment a ON a.id = l."appointmentId" WHERE l."documentId" = d.id AND l."deletedAt" IS NULL AND a."doctorId" = :doctorId)`,
        { doctorId: query.doctorId },
      );
    }
    if (query.appointmentId) {
      qb.andWhere(
        `EXISTS (SELECT 1 FROM appointment_document l WHERE l."documentId" = d.id AND l."deletedAt" IS NULL AND l."appointmentId" = :appointmentId)`,
        { appointmentId: query.appointmentId },
      );
    }
    if (query.kind) qb.andWhere('d.kind = :kind', { kind: query.kind });
    const rows = await qb.getMany();
    const more = rows.length > query.limit;
    const page = more ? rows.slice(0, query.limit) : rows;
    return {
      items: await this.toDtos(page, viewer),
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
      // Only what is shared with this doctor's own bookings.
      qb.where(
        `EXISTS (SELECT 1 FROM appointment_document l JOIN appointment a ON a.id = l."appointmentId" WHERE l."documentId" = d.id AND l."deletedAt" IS NULL AND a."doctorId" = :me)`,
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

  /**
   * A patient removes one of their documents. It disappears from the bag and
   * from every booking it was shared with; nothing is hard-deleted.
   */
  async remove(patientId: number, id: number): Promise<void> {
    const row = await this.db.medicalDocumentRepository.findOne({
      where: { id, patientId },
    });
    if (!row) throw new NotFoundException('Document not found');
    await this.db.manager.transaction(async (m) => {
      await m.getRepository(AppointmentDocument).softDelete({ documentId: id });
      await m.getRepository(MedicalDocument).softDelete(id);
    });
  }

  /**
   * Everything the patient has, newest first: their documents and the
   * prescriptions doctors wrote for them. Send `nextCursor` back as `cursor`.
   */
  async bag(patientId: number, query: BagQueryDto): Promise<BagPageDto> {
    let at: string | null = null;
    let src: string | null = null;
    let id: number | null = null;
    if (query.cursor) {
      const [a, b, c] = query.cursor.split('|');
      if (!a || !b || !Number.isInteger(Number(c))) {
        throw new BadRequestException('Invalid cursor');
      }
      [at, src, id] = [a, b, Number(c)];
    }
    const rows: { src: string; id: number; at: string }[] =
      await this.db.manager.query(
        `SELECT u.src, u.id, to_char(u.at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS at
         FROM (
           SELECT 'DOCUMENT' AS src, d.id AS id, d."createdAt" AS at
             FROM medical_document d
            WHERE d."patientId" = $1 AND d."deletedAt" IS NULL
           UNION ALL
           SELECT 'PRESCRIPTION', x.id, x."completedAt"
             FROM diagnosis x JOIN appointment a ON a.id = x."appointmentId"
            WHERE a."patientId" = $1 AND x.status = $2 AND x."deletedAt" IS NULL
         ) u
         WHERE $3::timestamptz IS NULL
            OR (u.at, u.src, u.id) < ($3::timestamptz, $4::text, $5::int)
         ORDER BY u.at DESC, u.src DESC, u.id DESC
         LIMIT $6`,
        [patientId, DiagnosisStatus.COMPLETED, at, src, id, query.limit + 1],
      );
    const more = rows.length > query.limit;
    const page = more ? rows.slice(0, query.limit) : rows;

    const docIds = page.filter((r) => r.src === 'DOCUMENT').map((r) => r.id);
    const rxIds = page.filter((r) => r.src === 'PRESCRIPTION').map((r) => r.id);
    const viewer: Viewer = {
      type: 'PATIENT',
      patientId,
      actorId: patientId,
      name: null,
    };
    const docs = docIds.length
      ? await this.db.medicalDocumentRepository.find({
          where: { id: In(docIds) },
        })
      : [];
    const dtos = new Map(
      (await this.toDtos(docs, viewer)).map((d) => [d.id, d]),
    );
    const rx = rxIds.length
      ? await this.db.diagnosisRepository
          .createQueryBuilder('x')
          .innerJoin('x.appointment', 'a')
          .innerJoin('x.doctor', 'dr')
          .select([
            'x.id',
            'x.sequence',
            'x.appointmentId',
            'x.doctorId',
            'x.completedAt',
            'a.appointmentDate',
            'dr.name',
            'dr.nameBN',
            'dr.profilePicUrl',
          ])
          .where('x.id IN (:...rxIds)', { rxIds })
          .getMany()
      : [];
    const prescriptions = new Map(rx.map((x) => [x.id, x]));

    const items: BagItemDto[] = [];
    for (const r of page) {
      const when = new Date(r.at);
      if (r.src === 'DOCUMENT') {
        const document = dtos.get(r.id);
        if (document) items.push({ source: 'DOCUMENT', at: when, document });
        continue;
      }
      const x = prescriptions.get(r.id);
      if (!x) continue;
      items.push({
        source: 'PRESCRIPTION',
        at: when,
        prescription: {
          id: x.id,
          sequence: x.sequence,
          appointmentId: x.appointmentId,
          appointmentDate: x.appointment.appointmentDate,
          doctorId: x.doctorId,
          doctorName: x.doctor.name,
          doctorNameBN: x.doctor.nameBN,
          doctorPicUrl: x.doctor.profilePicUrl,
          completedAt: x.completedAt,
        },
      });
    }
    const last = page[page.length - 1];
    return {
      items,
      nextCursor: more ? `${last.at}|${last.src}|${last.id}` : null,
    };
  }

  private async toDtos(
    rows: MedicalDocument[],
    viewer: Viewer,
  ): Promise<DocumentDto[]> {
    const shared = new Map<number, DocumentBookingDto[]>();
    if (rows.length) {
      const qb = this.db.appointmentDocumentRepository
        .createQueryBuilder('l')
        .innerJoin('l.appointment', 'a')
        .innerJoin('a.doctor', 'dr')
        .select([
          'l.id',
          'l.documentId',
          'a.id',
          'a.appointmentDate',
          'a.doctorId',
          'dr.name',
        ])
        .where('l.documentId IN (:...ids)', { ids: rows.map((r) => r.id) })
        .orderBy('a.appointmentDate', 'DESC');
      // A doctor sees only their own bookings, not where else it was shared.
      if (viewer.type === 'DOCTOR') {
        qb.andWhere('a.doctorId = :me', { me: viewer.doctorId });
      }
      for (const l of await qb.getMany()) {
        const list = shared.get(l.documentId) ?? [];
        list.push({
          appointmentId: l.appointment.id,
          appointmentDate: l.appointment.appointmentDate,
          doctorId: l.appointment.doctorId,
          doctorName: l.appointment.doctor.name,
        });
        shared.set(l.documentId, list);
      }
    }
    return Promise.all(
      rows.map(async (r) => ({
        id: r.id,
        kind: r.kind,
        title: r.title,
        description: r.description,
        mimeType: r.mimeType,
        sizeBytes: r.sizeBytes,
        url: (await this.uploads.url(r.filePath)) ?? '',
        attachedTo: shared.get(r.id) ?? [],
        uploadedBy: {
          type: r.creatorType as ActorType | null,
          name: r.creatorName,
        },
        createdAt: r.createdAt,
      })),
    );
  }
}
