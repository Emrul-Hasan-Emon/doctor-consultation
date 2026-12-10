import { Module } from '@nestjs/common';
import { ActivityModule } from '../activity/activity.module';
import { AppointmentModule } from '../appointment/appointment.module';
import { DoctorModule } from '../doctor/doctor.module';
import { PatientModule } from '../patient/patient.module';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';

/** Exports and reports for the admin. */
@Module({
  imports: [ActivityModule, AppointmentModule, DoctorModule, PatientModule],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportModule {}
