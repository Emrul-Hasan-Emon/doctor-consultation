import { Module } from '@nestjs/common';
import { GeoModule } from '../geo/geo.module';
import { AdminDoctorController } from './controllers/admin-doctor.controller';
import { DoctorDoctorController } from './controllers/doctor-doctor.controller';
import { PatientDoctorController } from './controllers/patient-doctor.controller';
import { AdminDoctorService } from './services/admin-doctor.service';
import { DoctorDoctorService } from './services/doctor-doctor.service';
import { PatientDoctorService } from './services/patient-doctor.service';
import { DoctorCommonService } from './services/doctor-common.service';

@Module({
  imports: [GeoModule],
  controllers: [
    AdminDoctorController,
    DoctorDoctorController,
    PatientDoctorController,
  ],
  providers: [
    DoctorCommonService,
    AdminDoctorService,
    DoctorDoctorService,
    PatientDoctorService,
  ],
  exports: [AdminDoctorService, DoctorDoctorService, PatientDoctorService],
})
export class DoctorModule {}
