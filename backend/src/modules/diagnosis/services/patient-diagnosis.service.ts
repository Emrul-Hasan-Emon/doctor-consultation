import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { DiagnosisStatus } from '../../../database/enums';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  PatientPrescriptionPageDto,
  PatientPrescriptionQueryDto,
} from '../dtos/patient-prescription.dto';
import { DoctorDiagnosisService } from './doctor-diagnosis.service';
import { DoctorPrescriptionPdfService } from './doctor-prescription-pdf.service';
import { NotFoundException } from '@nestjs/common';

/** A patient reads the prescriptions written for them, once completed. */
@Injectable()
export class PatientDiagnosisService {
  constructor(
    private readonly db: DatabaseService,
    private readonly prescriptions: DoctorDiagnosisService,
    private readonly pdfs: DoctorPrescriptionPdfService,
  ) {}

  /** Newest first, as an endless list. */
  async list(
    actor: AuthActor,
    query: PatientPrescriptionQueryDto,
  ): Promise<PatientPrescriptionPageDto> {
    const qb = this.db.diagnosisRepository
      .createQueryBuilder('x')
      .innerJoin('x.appointment', 'a')
      .innerJoin('x.doctor', 'd')
      .select([
        'x.id',
        'x.appointmentId',
        'x.sequence',
        'x.doctorId',
        'x.completedAt',
        'x.followUpDate',
        'd.name',
        'd.nameBN',
        'd.profilePicUrl',
        'a.appointmentDate',
      ])
      .where('x.status = :status', { status: DiagnosisStatus.COMPLETED })
      .andWhere('a.patientId = :me', { me: actor.profileId })
      .orderBy('x.id', 'DESC')
      .take(query.limit + 1);
    if (query.cursor) qb.andWhere('x.id < :cursor', { cursor: query.cursor });
    if (query.doctorId) {
      qb.andWhere('x.doctorId = :doctorId', { doctorId: query.doctorId });
    }
    if (query.appointmentId) {
      qb.andWhere('x.appointmentId = :appointmentId', {
        appointmentId: query.appointmentId,
      });
    }
    const rows = await qb.getMany();
    const more = rows.length > query.limit;
    const page = more ? rows.slice(0, query.limit) : rows;
    return {
      items: page.map((x) => ({
        id: x.id,
        appointmentId: x.appointmentId,
        sequence: x.sequence,
        doctorId: x.doctorId,
        doctorName: x.doctor.name,
        doctorNameBN: x.doctor.nameBN,
        doctorPicUrl: x.doctor.profilePicUrl,
        appointmentDate: x.appointment.appointmentDate,
        completedAt: x.completedAt,
        followUpDate: x.followUpDate,
      })),
      nextCursor: more ? page[page.length - 1].id : null,
    };
  }

  /** The whole prescription: complaints, medicines, advice, the doctor. */
  one(actor: AuthActor, id: number) {
    return this.prescriptions.viewCompleted(actor.profileId, id);
  }

  /** A short-lived link to the PDF, made if missing. */
  async pdf(actor: AuthActor, id: number) {
    const view = await this.prescriptions.viewCompleted(actor.profileId, id);
    const row = await this.db.diagnosisRepository.findOne({ where: { id } });
    if (!row) throw new NotFoundException('Prescription not found');
    void view;
    return this.pdfs.link(row.doctorId, id);
  }
}
