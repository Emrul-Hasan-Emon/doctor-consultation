import { Module } from '@nestjs/common';
import { AppointmentModule } from '../appointment/appointment.module';
import { DoctorModule } from '../doctor/doctor.module';
import { PatientModule } from '../patient/patient.module';
import { BulkController } from './bulk.controller';
import { BulkService } from './bulk.service';

@Module({
  imports: [AppointmentModule, DoctorModule, PatientModule],
  controllers: [BulkController],
  providers: [BulkService],
})
export class BulkModule {}
