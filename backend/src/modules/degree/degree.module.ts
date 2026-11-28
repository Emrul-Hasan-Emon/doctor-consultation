import { Module } from '@nestjs/common';
import { AdminDegreeController } from './controllers/admin-degree.controller';
import { DoctorDegreeController } from './controllers/doctor-degree.controller';
import { PatientDegreeController } from './controllers/patient-degree.controller';
import { AdminDegreeService } from './services/admin-degree.service';
import { DoctorDegreeService } from './services/doctor-degree.service';
import { PatientDegreeService } from './services/patient-degree.service';

@Module({
  controllers: [
    AdminDegreeController,
    DoctorDegreeController,
    PatientDegreeController,
  ],
  providers: [AdminDegreeService, DoctorDegreeService, PatientDegreeService],
  exports: [],
})
export class DegreeModule {}
