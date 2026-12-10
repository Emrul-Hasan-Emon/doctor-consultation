import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { SharedModule } from './modules/shared/shared.module';
import { validateEnv } from './modules/shared/config/env.validation';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { DoctorModule } from './modules/doctor/doctor.module';
import { DoctorStaffModule } from './modules/doctor-staff/doctor-staff.module';
import { PatientModule } from './modules/patient/patient.module';
import { SpecialityModule } from './modules/speciality/speciality.module';
import { PaymentModule } from './modules/payment/payment.module';
import { PaymentGatewayModule } from './modules/payment-gateway/payment-gateway.module';
import { HospitalModule } from './modules/hospital/hospital.module';
import { GeoModule } from './modules/geo/geo.module';
import { DegreeModule } from './modules/degree/degree.module';
import { ChamberModule } from './modules/chamber/chamber.module';
import { ScheduleModule } from './modules/schedule/schedule.module';
import { AppointmentModule } from './modules/appointment/appointment.module';
import { DiagnosisModule } from './modules/diagnosis/diagnosis.module';
import { PrescriptionTemplateModule } from './modules/prescription-template/prescription-template.module';
import { MedicineModule } from './modules/medicine/medicine.module';
import { ActivityModule } from './modules/activity/activity.module';
import { AdminUserModule } from './modules/admin-user/admin-user.module';
import { ReportModule } from './modules/report/report.module';
import { BulkModule } from './modules/bulk/bulk.module';
import { SettingsModule } from './modules/settings/settings.module';
import { CallModule } from './modules/call/call.module';
import { MedicalRecordModule } from './modules/medical-record/medical-record.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    SharedModule,
    DatabaseModule,
    AuthModule,
    DoctorModule,
    DoctorStaffModule,
    PatientModule,
    SpecialityModule,
    HospitalModule,
    PaymentGatewayModule,
    PaymentModule,
    GeoModule,
    DegreeModule,
    ChamberModule,
    ScheduleModule,
    AppointmentModule,
    DiagnosisModule,
    PrescriptionTemplateModule,
    MedicineModule,
    ActivityModule,
    CallModule,
    AdminUserModule,
    ReportModule,
    BulkModule,
    SettingsModule,
    MedicalRecordModule,
  ],
})
export class AppModule {}
