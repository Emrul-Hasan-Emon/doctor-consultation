import { Module } from '@nestjs/common';
import { GeoModule } from '../geo/geo.module';
import { AdminHospitalController } from './controllers/admin-hospital.controller';
import { DoctorHospitalController } from './controllers/doctor-hospital.controller';
import { PatientHospitalController } from './controllers/patient-hospital.controller';
import { AdminHospitalService } from './services/admin-hospital.service';
import { DoctorHospitalService } from './services/doctor-hospital.service';
import { PatientHospitalService } from './services/patient-hospital.service';

@Module({
  imports: [GeoModule],
  controllers: [
    AdminHospitalController,
    DoctorHospitalController,
    PatientHospitalController,
  ],
  providers: [
    AdminHospitalService,
    DoctorHospitalService,
    PatientHospitalService,
  ],
})
export class HospitalModule {}
