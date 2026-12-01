import { Module } from '@nestjs/common';
import { AppointmentModule } from '../appointment/appointment.module';
import { PrescriptionTemplateModule } from '../prescription-template/prescription-template.module';
import { AdminDiagnosisController } from './controllers/admin-diagnosis.controller';
import { DoctorDiagnosisController } from './controllers/doctor-diagnosis.controller';
import { AdminDiagnosisService } from './services/admin-diagnosis.service';
import { DoctorDiagnosisService } from './services/doctor-diagnosis.service';
import { DoctorHistoryService } from './services/doctor-history.service';
import { DoctorPrescriptionPdfService } from './services/doctor-prescription-pdf.service';
import { DoctorSavedItemService } from './services/doctor-saved-item.service';

@Module({
  imports: [AppointmentModule, PrescriptionTemplateModule],
  controllers: [AdminDiagnosisController, DoctorDiagnosisController],
  providers: [
    AdminDiagnosisService,
    DoctorDiagnosisService,
    DoctorHistoryService,
    DoctorPrescriptionPdfService,
    DoctorSavedItemService,
  ],
  exports: [AdminDiagnosisService, DoctorDiagnosisService],
})
export class DiagnosisModule {}
