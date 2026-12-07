import { Injectable, NotFoundException } from '@nestjs/common';
import { In } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { Degree, Doctor, Speciality } from '../../../database/entities';
import type { AuthActor } from '../../auth/types/auth-actor';
import { UploadService } from '../../shared/upload/upload.service';
import { refLookup } from '../../shared/utils/id-list';
import { canSignIn } from '../utils/doctor-status';
import { PatientDoctorDto } from '../dtos/patient-doctor.dto';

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
      })),
    );
  }
}
