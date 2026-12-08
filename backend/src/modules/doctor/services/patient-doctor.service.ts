import { Injectable, NotFoundException } from '@nestjs/common';
import { In } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { Degree, Doctor, Speciality } from '../../../database/entities';
import type { AuthActor } from '../../auth/types/auth-actor';
import { UploadService } from '../../shared/upload/upload.service';
import { refLookup } from '../../shared/utils/id-list';
import { canSignIn, isBookable } from '../utils/doctor-status';
import { escapeLike } from '../../shared/utils/like';
import {
  PatientDoctorBrowseQueryDto,
  PatientDoctorDto,
  PatientDoctorPageDto,
} from '../dtos/patient-doctor.dto';

/** What a patient may see of the doctors they are linked to. */
@Injectable()
export class PatientDoctorService {
  constructor(
    private readonly db: DatabaseService,
    private readonly uploads: UploadService,
  ) {}

  /** Every doctor the patient is linked to and who can still take bookings. */
  async list(actor: AuthActor): Promise<PatientDoctorDto[]> {
    const links = await this.db.doctorPatientRepository.find({
      where: { patientId: actor.profileId, isActive: true },
    });
    if (!links.length) return [];
    const doctors = await this.db.doctorRepository.find({
      where: { id: In(links.map((l) => l.doctorId)) },
      order: { name: 'ASC' },
    });
    return this.toDtos(doctors.filter(canSignIn));
  }

  /**
   * The doctors the patient is linked to, as an endless list (oldest link
   * first). Send the last id back as `cursor`.
   */
  async browse(
    actor: AuthActor,
    query: PatientDoctorBrowseQueryDto,
  ): Promise<PatientDoctorPageDto> {
    const qb = this.db.doctorRepository
      .createQueryBuilder('d')
      .where(
        `EXISTS (SELECT 1 FROM doctor_patient dp WHERE dp."doctorId" = d.id AND dp."patientId" = :me AND dp."isActive" = true)`,
        { me: actor.profileId },
      )
      .orderBy('d.id', 'ASC')
      .take(query.limit + 1);
    if (query.cursor) qb.andWhere('d.id > :cursor', { cursor: query.cursor });
    const search = query.search?.trim();
    if (search) {
      qb.andWhere('(d.name ILIKE :q OR d."nameBN" ILIKE :q)', {
        q: `%${escapeLike(search)}%`,
      });
    }
    if (query.specialityId) {
      qb.andWhere(':speciality = ANY(d."specialityIds")', {
        speciality: query.specialityId,
      });
    }
    const rows = await qb.getMany();
    const more = rows.length > query.limit;
    const page = more ? rows.slice(0, query.limit) : rows;
    return {
      items: await this.toDtos(page),
      nextCursor: more ? page[page.length - 1].id : null,
    };
  }

  /** One of my doctors; anyone else's reads as missing. */
  async detail(actor: AuthActor, id: number): Promise<PatientDoctorDto> {
    const link = await this.db.doctorPatientRepository.findOne({
      where: { patientId: actor.profileId, doctorId: id, isActive: true },
    });
    if (!link) throw new NotFoundException('Doctor not found');
    const doctor = await this.db.doctorRepository.findOne({ where: { id } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return (await this.toDtos([doctor]))[0];
  }

  /** The doctor chosen at sign in. */
  async current(actor: AuthActor): Promise<PatientDoctorDto> {
    if (!actor.doctorId) throw new NotFoundException('Choose a doctor first');
    const doctor = await this.db.doctorRepository.findOne({
      where: { id: actor.doctorId },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return (await this.toDtos([doctor]))[0];
  }

  private async toDtos(doctors: Doctor[]): Promise<PatientDoctorDto[]> {
    const specialityIds = doctors.flatMap((d) => d.specialityIds ?? []);
    const degreeIds = doctors.flatMap((d) => d.degreeIds ?? []);
    const [specialities, degrees] = await Promise.all([
      refLookup(this.db.manager, Speciality, specialityIds),
      refLookup(this.db.manager, Degree, degreeIds),
    ]);
    return Promise.all(
      doctors.map(async (d) => ({
        id: d.id,
        name: d.name,
        nameBN: d.nameBN,
        profilePicUrl: await this.uploads.url(
          d.profilePicPath,
          d.profilePicUrl,
        ),
        specialities: specialities(d.specialityIds),
        degrees: degrees(d.degreeIds),
        workingAt: d.workingAt,
        workingAtBN: d.workingAtBN,
        experience: d.experience,
        biography: d.biography,
        biographyBN: d.biographyBN,
        canBook: isBookable(d),
      })),
    );
  }
}
