import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager, QueryFailedError } from 'typeorm';
import { AppointmentBookingService } from '../../appointment/services/appointment-booking.service';
import { AppointmentCommonService } from '../../appointment/services/appointment-common.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { PrescriptionTemplateCommonService } from '../../prescription-template/services/prescription-template-common.service';
import { AuditService } from '../../shared/audit/audit.service';
import { UploadService } from '../../shared/upload/upload.service';
import { addDays } from '../../shared/utils/date';
import { refLookup } from '../../shared/utils/id-list';
import { DatabaseService } from '../../../database/database.service';
import {
  Appointment,
  Degree,
  Diagnosis,
  DiagnosisItem,
  DiagnosisMedicine,
  Medicine,
  Speciality,
} from '../../../database/entities';
import {
  ActorType,
  AppointmentStatus,
  DiagnosisStatus,
} from '../../../database/enums';
import { SaveDiagnosisDto } from '../dtos/diagnosis.dto';

const blank = (v: string | null | undefined) => v?.trim() || null;

/** A doctor's prescriptions: one per appointment, draft until completed. */
@Injectable()
export class DoctorDiagnosisService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly uploads: UploadService,
    private readonly booking: AppointmentBookingService,
    private readonly appointments: AppointmentCommonService,
    private readonly templates: PrescriptionTemplateCommonService,
  ) {}

  /** The prescription of an appointment, creating the empty draft if needed. */
  async open(doctorId: number, appointmentId: number) {
    const appointment = await this.ownAppointment(
      this.db.manager,
      doctorId,
      appointmentId,
    );
    const repo = this.db.diagnosisRepository;
    if (!(await repo.existsBy({ appointmentId }))) {
      this.assertWritable(appointment.status);
      try {
        await repo.save(repo.create({ appointmentId, doctorId }));
      } catch (error) {
        // Two tabs opened it at once: the other insert won.
        const code =
          error instanceof QueryFailedError &&
          (error.driverError as { code?: string }).code;
        if (code !== '23505') throw error;
      }
    }
    return this.byAppointment(doctorId, appointmentId);
  }

  async byAppointment(doctorId: number, appointmentId: number) {
    const row = await this.db.diagnosisRepository.findOne({
      where: { appointmentId, doctorId },
    });
    if (!row) throw new NotFoundException('Prescription not found');
    return this.view(row);
  }

  async save(doctorId: number, id: number, dto: SaveDiagnosisDto) {
    await this.db.transaction(async (m) => {
      const { appointment } = await this.lockWritable(m, doctorId, id);

      // Names are copied, so the id only has to exist when it is given.
      const wanted = [
        ...new Set(dto.medicines.flatMap((x) => x.medicineId ?? [])),
      ];
      if (wanted.length) {
        const found = await m
          .getRepository(Medicine)
          .createQueryBuilder('x')
          .where('x.id IN (:...wanted)', { wanted })
          .getCount();
        if (found !== wanted.length) {
          throw new BadRequestException('Medicine not found in the catalog');
        }
      }

      const items = m.getRepository(DiagnosisItem);
      const medicines = m.getRepository(DiagnosisMedicine);
      await items.delete({ diagnosisId: id });
      await medicines.delete({ diagnosisId: id });
      await items.save(
        dto.items.map((x, sortOrder) =>
          items.create({
            diagnosisId: id,
            kind: x.kind,
            text: x.text.trim(),
            code: blank(x.code),
            sortOrder,
          }),
        ),
      );
      await medicines.save(
        dto.medicines.map((x, sortOrder) =>
          medicines.create({
            diagnosisId: id,
            sortOrder,
            medicineId: x.medicineId ?? null,
            brandName: x.brandName.trim(),
            genericName: blank(x.genericName),
            manufacturer: blank(x.manufacturer),
            strength: blank(x.strength),
            dosage: blank(x.dosage),
            dar: blank(x.dar),
            frequency: blank(x.frequency),
            duration: blank(x.duration),
            instruction: blank(x.instruction),
            isChronic: x.isChronic ?? false,
          }),
        ),
      );
      await m.getRepository(Diagnosis).update(id, {
        followUpDay: dto.followUpDay ?? null,
        followUpComment: blank(dto.followUpComment),
      });
      if (dto.patientDetails) {
        await m.getRepository(Appointment).update(appointment.id, {
          patientDetails: { ...dto.patientDetails },
        });
      }
    });
    const row = await this.db.diagnosisRepository.findOneByOrFail({ id });
    return this.view(row);
  }

  /** Finishes the prescription and the visit together, or neither. */
  async complete(actor: AuthActor, doctorId: number, id: number) {
    await this.db.transaction(async (m) => {
      const { diagnosis, appointment } = await this.lockWritable(
        m,
        doctorId,
        id,
      );

      const lines =
        (await m.getRepository(DiagnosisItem).countBy({ diagnosisId: id })) +
        (await m.getRepository(DiagnosisMedicine).countBy({ diagnosisId: id }));
      if (!lines) {
        throw new BadRequestException(
          'Add a complaint, diagnosis, medicine, test or advice first',
        );
      }
      const by = { type: ActorType.DOCTOR, id: actor.profileId };
      const opts = { restrictToDoctorId: doctorId, manager: m };
      if (appointment.status === AppointmentStatus.CONFIRMED) {
        // Writing the prescription is the consultation: start it first. This
        // refuses a visit that is still in the future.
        await this.booking.changeStatus(
          by,
          appointment.id,
          AppointmentStatus.IN_PROGRESS,
          opts,
        );
      }
      if (appointment.status !== AppointmentStatus.COMPLETED) {
        await this.booking.changeStatus(
          by,
          appointment.id,
          AppointmentStatus.COMPLETED,
          opts,
        );
      }
      // From now on it is always drawn with this version of the design.
      const template = await this.templates.effective(
        doctorId,
        appointment.chamberId,
        m,
      );
      await m.getRepository(Diagnosis).update(id, {
        templateId: template?.id ?? null,
        status: DiagnosisStatus.COMPLETED,
        completedAt: new Date(),
        followUpDate: diagnosis.followUpDay
          ? addDays(appointment.appointmentDate, diagnosis.followUpDay)
          : null,
      });
      await this.audit.log(
        actor,
        {
          action: 'PRESCRIPTION_COMPLETE',
          entityType: 'Diagnosis',
          entityId: id,
        },
        m,
      );
    });
    const row = await this.db.diagnosisRepository.findOneByOrFail({ id });
    return this.view(row);
  }

  /**
   * Locks a draft that may still be written: not completed, and its visit
   * neither cancelled nor missed. Every change to a prescription starts here.
   */
  async lockWritable(m: EntityManager, doctorId: number, id: number) {
    const diagnosis = await this.lockDraft(m, doctorId, id);
    const appointment = await this.ownAppointment(
      m,
      doctorId,
      diagnosis.appointmentId,
    );
    this.assertWritable(appointment.status);
    return { diagnosis, appointment };
  }

  /** Locks a draft of this doctor. A completed prescription never changes. */
  private async lockDraft(
    m: EntityManager,
    doctorId: number,
    id: number,
  ): Promise<Diagnosis> {
    const row = await m.getRepository(Diagnosis).findOne({
      where: { id, doctorId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!row) throw new NotFoundException('Prescription not found');
    if (row.status !== DiagnosisStatus.DRAFT) {
      throw new ConflictException('A completed prescription cannot be changed');
    }
    return row;
  }

  private assertWritable(status: AppointmentStatus) {
    if (status === AppointmentStatus.PENDING) {
      throw new ConflictException(
        'Confirm this appointment before writing its prescription',
      );
    }
    if (
      status === AppointmentStatus.CANCELLED ||
      status === AppointmentStatus.NO_SHOW
    ) {
      throw new ConflictException(
        'This appointment was cancelled or missed, so it has no prescription',
      );
    }
  }

  private async ownAppointment(
    m: EntityManager,
    doctorId: number,
    id: number,
  ): Promise<Appointment> {
    const row = await m
      .getRepository(Appointment)
      .findOne({ where: { id, doctorId } });
    if (!row) throw new NotFoundException('Appointment not found');
    return row;
  }

  /** Everything the editor, the preview and the printed page need. */
  private async view(d: Diagnosis) {
    const [appointment, items, medicines, doctor, history] = await Promise.all([
      this.appointments.get(d.appointmentId, d.doctorId),
      this.db.diagnosisItemRepository.find({
        where: { diagnosisId: d.id },
        order: { sortOrder: 'ASC', id: 'ASC' },
      }),
      this.db.diagnosisMedicineRepository.find({
        where: { diagnosisId: d.id },
        order: { sortOrder: 'ASC', id: 'ASC' },
      }),
      this.header(d.doctorId),
      this.historyOf(d.id),
    ]);
    return {
      id: d.id,
      status: d.status,
      completedAt: d.completedAt,
      followUpDay: d.followUpDay,
      followUpDate: d.followUpDate,
      followUpComment: d.followUpComment,
      appointment,
      doctor,
      template: await this.templateOf(d, appointment.chamber.id),
      items: items.map((x) => ({ kind: x.kind, text: x.text, code: x.code })),
      medicines: medicines.map((x) => ({
        medicineId: x.medicineId,
        brandName: x.brandName,
        genericName: x.genericName,
        manufacturer: x.manufacturer,
        strength: x.strength,
        dosage: x.dosage,
        dar: x.dar,
        frequency: x.frequency,
        duration: x.duration,
        instruction: x.instruction,
        isChronic: x.isChronic,
      })),
      history,
    };
  }

  /** A draft follows the current design; a completed one keeps its own. */
  private async templateOf(d: Diagnosis, chamberId: number) {
    const row =
      d.status === DiagnosisStatus.COMPLETED
        ? d.templateId
          ? await this.templates.version(d.templateId)
          : null
        : await this.templates.effective(d.doctorId, chamberId);
    return this.templates.view(row);
  }

  private async historyOf(diagnosisId: number) {
    const options = { where: { diagnosisId }, order: { id: 'ASC' as const } };
    const [vitals, pastIllness, drug, family, menstrual] = await Promise.all([
      this.db.vitalsRepository.find(options),
      this.db.pastIllnessRepository.find(options),
      this.db.drugHistoryRepository.find(options),
      this.db.familyHistoryRepository.find(options),
      this.db.menstrualHistoryRepository.find(options),
    ]);
    return { vitals, pastIllness, drug, family, menstrual };
  }

  /** The doctor as printed on the prescription. */
  private async header(doctorId: number) {
    const d = await this.db.doctorRepository.findOneByOrFail({ id: doctorId });
    const [specialities, degrees] = await Promise.all([
      refLookup(this.db.manager, Speciality, d.specialityIds),
      refLookup(this.db.manager, Degree, d.degreeIds),
    ]);
    return {
      name: d.name,
      nameBN: d.nameBN,
      bmdcCode: d.bmdcCode,
      specialities: specialities(d.specialityIds),
      degrees: degrees(d.degreeIds),
      // Signatures are private: this link expires.
      signatureUrl: await this.uploads.url(d.signaturePath, d.signatureUrl),
    };
  }
}
