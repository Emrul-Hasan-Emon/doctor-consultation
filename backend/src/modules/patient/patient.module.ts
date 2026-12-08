import { Module } from '@nestjs/common';
import { AdminPatientRequestController } from './controllers/admin-patient-request.controller';
import { DoctorPatientRequestController } from './controllers/doctor-patient-request.controller';
import { PatientRequestService } from './services/patient-request.service';
import { AdminPatientController } from './controllers/admin-patient.controller';
import { DoctorPatientController } from './controllers/doctor-patient.controller';
import { PatientPatientController } from './controllers/patient-patient.controller';
import { AdminPatientService } from './services/admin-patient.service';
import { DoctorPatientService } from './services/doctor-patient.service';
import { PatientPatientService } from './services/patient-patient.service';
import { PatientCommonService } from './services/patient-common.service';

@Module({
  controllers: [
    AdminPatientController,
    DoctorPatientController,
    PatientPatientController,
    AdminPatientRequestController,
    DoctorPatientRequestController,
  ],
  providers: [
    PatientCommonService,
    AdminPatientService,
    DoctorPatientService,
    PatientPatientService,
    PatientRequestService,
  ],
  exports: [AdminPatientService, DoctorPatientService, PatientPatientService],
})
export class PatientModule {}
