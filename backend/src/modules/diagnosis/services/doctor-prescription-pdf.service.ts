import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { IsNull } from 'typeorm';
import { PdfRendererService } from '../../shared/pdf/pdf-renderer.service';
import { UploadService } from '../../shared/upload/upload.service';
import { DatabaseService } from '../../../database/database.service';
import { Diagnosis } from '../../../database/entities';
import { DiagnosisStatus } from '../../../database/enums';
import { DoctorDiagnosisService } from './doctor-diagnosis.service';

/** The stored PDF of a completed prescription. Made once, then only read. */
@Injectable()
export class DoctorPrescriptionPdfService {
  private readonly logger = new Logger(DoctorPrescriptionPdfService.name);
  /** So that two requests for one prescription share one rendering. */
  private readonly making = new Map<number, Promise<void>>();

  constructor(
    private readonly db: DatabaseService,
    private readonly uploads: UploadService,
    private readonly renderer: PdfRendererService,
    private readonly diagnoses: DoctorDiagnosisService,
  ) {}

  /** A short-lived link to the file, which is made now if it is missing. */
  async link(doctorId: number, id: number) {
    let row = await this.own(doctorId, id);
    if (row.status !== DiagnosisStatus.COMPLETED) {
      throw new ConflictException('Only a completed prescription has a PDF');
    }
    if (!row.pdfFileKey) {
      await this.make(row);
      row = await this.own(doctorId, id);
    }
    return {
      url: await this.uploads.url(row.pdfFileKey),
      generatedAt: row.pdfGeneratedAt,
    };
  }

  /**
   * Called after completion, without waiting. A failure is only logged: the
   * prescription stays completed and the next request tries again.
   */
  prepare(doctorId: number, id: number): void {
    // The reason is logged where it happens.
    void this.link(doctorId, id).catch(() => undefined);
  }

  private async own(doctorId: number, id: number): Promise<Diagnosis> {
    const row = await this.db.diagnosisRepository.findOne({
      where: { id, doctorId },
    });
    if (!row) throw new NotFoundException('Prescription not found');
    return row;
  }

  private make(row: Diagnosis): Promise<void> {
    let job = this.making.get(row.id);
    if (!job) {
      job = this.create(row).finally(() => this.making.delete(row.id));
      this.making.set(row.id, job);
    }
    return job;
  }

  private async create(row: Diagnosis): Promise<void> {
    let path: string;
    try {
      const view = await this.diagnoses.byAppointment(
        row.doctorId,
        row.appointmentId,
      );
      const file = await this.renderer.prescription(view);
      path = await this.uploads.savePdf(file, 'doctorPrescription');
    } catch (error) {
      this.logger.warn(
        `PDF of prescription ${row.id} failed: ${String(error).split('\n')[0]}`,
      );
      throw new ServiceUnavailableException(
        'The PDF could not be made. Try again in a moment.',
      );
    }
    // Another server may have stored one in the meantime: the first stays.
    const result = await this.db.diagnosisRepository.update(
      { id: row.id, pdfFileKey: IsNull() },
      { pdfFileKey: path, pdfGeneratedAt: new Date() },
    );
    if (!result.affected) await this.uploads.remove(path);
  }
}
