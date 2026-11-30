import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { Degree, Speciality } from '../../../database/entities';
import { UploadService } from '../../shared/upload/upload.service';
import { refLookup } from '../../shared/utils/id-list';
import { DoctorProfileDto } from '../dtos/doctor-profile.dto';

@Injectable()
export class DoctorDoctorService {
  constructor(
    private readonly db: DatabaseService,
    private readonly uploads: UploadService,
  ) {}

  async profile(doctorId: number): Promise<DoctorProfileDto> {
    const d = await this.db.doctorRepository.findOne({
      where: { id: doctorId },
      relations: { account: true },
    });
    if (!d) throw new NotFoundException('Doctor not found');
    const [specialities, degrees] = await Promise.all([
      refLookup(this.db.manager, Speciality, d.specialityIds),
      refLookup(this.db.manager, Degree, d.degreeIds),
    ]);
    return {
      id: d.id,
      name: d.name,
      nameBN: d.nameBN,
      mobile: d.account.mobile,
      email: d.account.email,
      status: d.status,
      bmdcCode: d.bmdcCode,
      profilePicUrl: await this.uploads.url(d.profilePicPath, d.profilePicUrl),
      specialities: specialities(d.specialityIds),
      degrees: degrees(d.degreeIds),
    };
  }
}
