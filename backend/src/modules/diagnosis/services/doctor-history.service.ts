import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager, EntityTarget, Not } from 'typeorm';
import { todayDhaka } from '../../shared/utils/date';
import { DatabaseService } from '../../../database/database.service';
import {
  Appointment,
  DrugHistory,
  FamilyHistory,
  MenstrualHistory,
  PastIllness,
  Vitals,
} from '../../../database/entities';
import { DiagnosisStatus, PrescriptionItemKind } from '../../../database/enums';
import { HistoryType } from '../dtos/history.dto';
import { DoctorDiagnosisService } from './doctor-diagnosis.service';

type HistoryRow =
  Vitals | PastIllness | DrugHistory | FamilyHistory | MenstrualHistory;

const ENTITIES: Record<HistoryType, EntityTarget<HistoryRow>> = {
  [HistoryType.VITALS]: Vitals,
  [HistoryType.PAST_ILLNESS]: PastIllness,
  [HistoryType.DRUG]: DrugHistory,
  [HistoryType.FAMILY]: FamilyHistory,
  [HistoryType.MENSTRUAL]: MenstrualHistory,
};

/** How many earlier entries of each kind are shown beside a prescription. */
const PAST_LIMIT = 20;

@Injectable()
export class DoctorHistoryService {
  constructor(
    private readonly db: DatabaseService,
    private readonly diagnoses: DoctorDiagnosisService,
  ) {}

  /** Adds one history entry to a draft. Ids come from the draft, never the body. */
  async add(
    doctorId: number,
    diagnosisId: number,
    type: HistoryType,
    values: object,
  ) {
    const filled = Object.fromEntries(
      Object.entries(values).filter(([, v]) => v !== undefined && v !== ''),
    );
    if (!Object.keys(filled).length) {
      throw new BadRequestException('Fill in at least one field');
    }
    return this.db.transaction(async (m) => {
      const diagnosis = await this.diagnoses.lockDraft(
        m,
        doctorId,
        diagnosisId,
      );
      const appointment = await m
        .getRepository(Appointment)
        .findOneByOrFail({ id: diagnosis.appointmentId });
      const repo = m.getRepository(ENTITIES[type]);
      return repo.save(
        repo.create({
          ...filled,
          diagnosisId,
          appointmentId: appointment.id,
          patientId: appointment.patientId,
          doctorId,
          date: todayDhaka(),
        }),
      );
    });
  }

  async remove(
    doctorId: number,
    diagnosisId: number,
    type: HistoryType,
    id: number,
  ): Promise<void> {
    await this.db.transaction(async (m: EntityManager) => {
      await this.diagnoses.lockDraft(m, doctorId, diagnosisId);
      const result = await m
        .getRepository(ENTITIES[type])
        .delete({ id, diagnosisId });
      if (!result.affected) throw new NotFoundException('Entry not found');
    });
  }

  /**
   * Earlier entries and prescriptions of the same patient. Only what this
   * doctor recorded: sharing between doctors needs a policy first.
   */
  async past(doctorId: number, diagnosisId: number) {
    const current = await this.db.diagnosisRepository.findOne({
      where: { id: diagnosisId, doctorId },
    });
    if (!current) throw new NotFoundException('Prescription not found');
    const { patientId } = await this.db.appointmentRepository.findOneByOrFail({
      id: current.appointmentId,
    });
    const options = {
      where: { patientId, doctorId, diagnosisId: Not(diagnosisId) },
      order: { id: 'DESC' as const },
      take: PAST_LIMIT,
    };
    const [vitals, pastIllness, drug, family, menstrual, earlier] =
      await Promise.all([
        this.db.vitalsRepository.find(options),
        this.db.pastIllnessRepository.find(options),
        this.db.drugHistoryRepository.find(options),
        this.db.familyHistoryRepository.find(options),
        this.db.menstrualHistoryRepository.find(options),
        this.db.diagnosisRepository
          .createQueryBuilder('d')
          .innerJoinAndSelect('d.appointment', 'a')
          .leftJoinAndSelect('d.items', 'i')
          .leftJoinAndSelect('d.medicines', 'x')
          .where('d.doctorId = :doctorId AND a.patientId = :patientId', {
            doctorId,
            patientId,
          })
          .andWhere('d.id <> :diagnosisId AND d.status = :status', {
            diagnosisId,
            status: DiagnosisStatus.COMPLETED,
          })
          .orderBy('d.id', 'DESC')
          .take(10)
          .getMany(),
      ]);
    return {
      vitals,
      pastIllness,
      drug,
      family,
      menstrual,
      prescriptions: earlier.map((d) => ({
        appointmentId: d.appointmentId,
        date: d.appointment.appointmentDate,
        diagnoses: d.items
          .filter((i) => i.kind === PrescriptionItemKind.DIAGNOSIS)
          .map((i) => i.text),
        medicines: d.medicines.map((x) => x.brandName),
      })),
    };
  }
}
