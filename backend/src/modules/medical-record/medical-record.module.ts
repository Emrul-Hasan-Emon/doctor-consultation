import { Module } from '@nestjs/common';
import { AdminDocumentController } from './controllers/admin-document.controller';
import { DoctorDocumentController } from './controllers/doctor-document.controller';
import { PatientDocumentController } from './controllers/patient-document.controller';
import { MedicalDocumentService } from './services/medical-document.service';

/** Reports, scans and photos kept for patients. */
@Module({
  controllers: [
    PatientDocumentController,
    DoctorDocumentController,
    AdminDocumentController,
  ],
  providers: [MedicalDocumentService],
  exports: [MedicalDocumentService],
})
export class MedicalRecordModule {}
