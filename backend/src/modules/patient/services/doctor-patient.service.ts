import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Brackets, SelectQueryBuilder } from 'typeorm';
import type { AuthActor } from '../../auth/types/auth-actor';
import { Paginated, paginated } from '../../shared/dto/paginated';
import { toRef } from '../../shared/dto/ref.dto';
import { escapeLike } from '../../shared/utils/like';
import { tryNormalizeMobile } from '../../shared/utils/mobile';
import { DatabaseService } from '../../../database/database.service';
import { DoctorPatient } from '../../../database/entities';
import {
  DoctorCreatePatientDto,
  DoctorPatientDto,
  DoctorPatientListQueryDto,
} from '../dtos/doctor-patient.dto';
import { PatientCommonService } from './patient-common.service';

/** A doctor sees only patients with an active link to them. */
@Injectable()
export class DoctorPatientService {
  constructor(
    private readonly db: DatabaseService,
    private readonly common: PatientCommonService,
  ) {}

  async list(
    doctorId: number,
    query: DoctorPatientListQueryDto,
  ): Promise<Paginated<DoctorPatientDto>> {
    const qb = this.links(doctorId);
    const search = query.search?.trim();
    if (search) {
      qb.andWhere(
        new Brackets((w) => {
          w.where('p.name ILIKE :like')
            .orWhere('p.nameBN ILIKE :like')
            .orWhere('a.mobile ILIKE :like');
        }),
      ).setParameter('like', `%${escapeLike(search)}%`);
    }
    const [rows, total] = await qb
      .orderBy('dp.id', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();
    return paginated(rows.map(toDto), total, query.page, query.limit);
  }

  async get(doctorId: number, patientId: number): Promise<DoctorPatientDto> {
    const link = await this.links(doctorId)
      .andWhere('dp.patientId = :patientId', { patientId })
      .getOne();
    if (!link) throw new NotFoundException('Patient not found');
    return toDto(link);
  }

  async create(
    actor: AuthActor,
    doctorId: number,
    dto: DoctorCreatePatientDto,
  ): Promise<DoctorPatientDto> {
    try {
      const id = await this.common.create(
        { ...dto, doctorIds: [doctorId] },
        actor,
      );
      return this.get(doctorId, id);
    } catch (error) {
      if (!(error instanceof ConflictException)) throw error;
      // Linking an existing patient would show their details to any doctor who
      // knows the number, so only an administrator does that.
      const mobile = tryNormalizeMobile(dto.mobile);
      const mine = await this.links(doctorId)
        .andWhere('a.mobile = :mobile', { mobile })
        .getExists();
      throw new ConflictException(
        mine
          ? 'This patient is already on your list'
          : 'This mobile number is already registered. Ask the administrator to link the patient to you.',
      );
    }
  }

  async setPhoto(
    actor: AuthActor,
    doctorId: number,
    patientId: number,
    file: Express.Multer.File | undefined,
  ): Promise<DoctorPatientDto> {
    await this.common.setPhoto(patientId, file, actor, doctorId);
    return this.get(doctorId, patientId);
  }

  private links(doctorId: number): SelectQueryBuilder<DoctorPatient> {
    return this.db.doctorPatientRepository
      .createQueryBuilder('dp')
      .innerJoinAndSelect('dp.patient', 'p')
      .innerJoinAndSelect('p.account', 'a')
      .innerJoinAndSelect('p.division', 'dv')
      .innerJoinAndSelect('p.district', 'dt')
      .where('dp.doctorId = :doctorId AND dp.isActive = true', { doctorId });
  }
}

function toDto({ patient: p, createdAt }: DoctorPatient): DoctorPatientDto {
  return {
    id: p.id,
    name: p.name,
    nameBN: p.nameBN,
    mobile: p.account.mobile,
    division: p.division ? toRef(p.division) : null,
    district: p.district ? toRef(p.district) : null,
    address: p.address,
    addressBN: p.addressBN,
    profilePicUrl: p.profilePicUrl,
    isActive: p.isActive,
    linkedAt: createdAt,
  };
}
