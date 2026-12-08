import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { DoctorPatient } from '../../../database/entities';
import { LinkApproval } from '../../../database/enums';
import type { AuthActor } from '../../auth/types/auth-actor';
import { isBookable } from '../../doctor/utils/doctor-status';
import { cleanAccessKey, isAccessKey } from '../../doctor/utils/access-key';
import { Paginated, paginated } from '../../shared/dto/paginated';
import { toRef } from '../../shared/dto/ref.dto';
import {
  MyRequestDto,
  PatientRequestDto,
  PatientRequestQueryDto,
} from '../dtos/patient-request.dto';
import { PatientCommonService } from './patient-common.service';

const NO_SUCH_KEY = 'No doctor has this key';

/**
 * A patient who types a doctor's key asks to join. Until the doctor or an
 * administrator accepts, the link stays inactive, so the patient is on none of
 * the doctor's lists and cannot book.
 */
@Injectable()
export class PatientRequestService {
  constructor(
    private readonly db: DatabaseService,
    private readonly common: PatientCommonService,
  ) {}

  /** The patient asks to join. Wrong, unused or unavailable keys all read alike. */
  async join(actor: AuthActor, text: string): Promise<MyRequestDto> {
    const key = cleanAccessKey(text);
    if (!isAccessKey(key)) throw new NotFoundException(NO_SUCH_KEY);
    const doctor = await this.db.doctorRepository.findOne({
      where: { accessKey: key },
    });
    if (!doctor || !isBookable(doctor))
      throw new NotFoundException(NO_SUCH_KEY);
    const patientId = actor.profileId;
    const id = await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(DoctorPatient);
      const link = await repo.findOne({
        where: { patientId, doctorId: doctor.id },
        lock: { mode: 'pessimistic_write' },
      });
      if (link?.isActive) {
        throw new ConflictException('You are already with this doctor');
      }
      if (link?.approval === LinkApproval.PENDING) {
        throw new ConflictException('Your request is waiting for approval');
      }
      let linkId: number;
      if (link) {
        // Asking again after a refusal or after being removed.
        await repo.update(link.id, {
          approval: LinkApproval.PENDING,
          isActive: false,
        });
        linkId = link.id;
      } else {
        const created = await repo.save(
          repo.create({
            patientId,
            doctorId: doctor.id,
            isActive: false,
            approval: LinkApproval.PENDING,
          }),
        );
        linkId = created.id;
      }
      await this.common.logLink(
        actor,
        'PATIENT_JOIN_REQUEST',
        patientId,
        doctor.id,
        manager,
      );
      return linkId;
    });
    const row = await this.db.doctorPatientRepository.findOneOrFail({
      where: { id },
      relations: { doctor: true },
    });
    return {
      id: row.id,
      doctor: toRef(row.doctor),
      approval: row.approval,
      requestedAt: row.updatedAt,
    };
  }

  /** The patient's own waiting and refused requests. */
  async mine(actor: AuthActor): Promise<MyRequestDto[]> {
    const rows = await this.db.doctorPatientRepository
      .createQueryBuilder('dp')
      .innerJoinAndSelect('dp.doctor', 'd')
      .where('dp.patientId = :id AND dp.isActive = false', {
        id: actor.profileId,
      })
      .andWhere('dp.approval IN (:...states)', {
        states: [LinkApproval.PENDING, LinkApproval.REJECTED],
      })
      .orderBy('dp.updatedAt', 'DESC')
      .getMany();
    return rows.map((r) => ({
      id: r.id,
      doctor: toRef(r.doctor),
      approval: r.approval,
      requestedAt: r.updatedAt,
    }));
  }

  /** With `ownerId`, only that doctor's requests exist. */
  async list(
    query: PatientRequestQueryDto,
    ownerId?: number,
  ): Promise<Paginated<PatientRequestDto>> {
    const qb = this.db.doctorPatientRepository
      .createQueryBuilder('dp')
      .innerJoinAndSelect('dp.patient', 'p')
      .innerJoinAndSelect('p.account', 'a')
      .innerJoinAndSelect('dp.doctor', 'd')
      .where('dp.approval = :approval', {
        approval: query.approval ?? LinkApproval.PENDING,
      })
      .andWhere('dp.isActive = false');
    const doctorId = ownerId ?? query.doctorId;
    if (doctorId !== undefined)
      qb.andWhere('dp.doctorId = :doctorId', { doctorId });
    const [rows, total] = await qb
      .orderBy('dp.updatedAt', 'ASC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();
    return paginated(
      rows.map((r) => ({
        id: r.id,
        patientId: r.patientId,
        name: r.patient.name,
        nameBN: r.patient.nameBN,
        mobile: r.patient.account.mobile,
        profilePicUrl: r.patient.profilePicUrl,
        doctor: toRef(r.doctor),
        approval: r.approval,
        requestedAt: r.updatedAt,
      })),
      total,
      query.page,
      query.limit,
    );
  }

  async approve(id: number, actor: AuthActor, ownerId?: number) {
    await this.decide(id, true, actor, ownerId);
  }

  async reject(id: number, actor: AuthActor, ownerId?: number) {
    await this.decide(id, false, actor, ownerId);
  }

  private async decide(
    id: number,
    approve: boolean,
    actor: AuthActor,
    ownerId?: number,
  ): Promise<void> {
    await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(DoctorPatient);
      const link = await repo.findOne({
        where: { id, ...(ownerId ? { doctorId: ownerId } : {}) },
        lock: { mode: 'pessimistic_write' },
      });
      if (!link) throw new NotFoundException('Request not found');
      if (link.approval !== LinkApproval.PENDING) {
        throw new ConflictException('This request was already answered');
      }
      await repo.update(
        id,
        approve
          ? {
              approval: LinkApproval.APPROVED,
              isActive: true,
              deactivatedAt: null,
            }
          : { approval: LinkApproval.REJECTED },
      );
      await this.common.logLink(
        actor,
        approve ? 'PATIENT_JOIN_APPROVE' : 'PATIENT_JOIN_REJECT',
        link.patientId,
        link.doctorId,
        manager,
      );
    });
  }
}
