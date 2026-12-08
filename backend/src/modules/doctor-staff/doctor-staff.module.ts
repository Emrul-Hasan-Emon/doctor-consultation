import { Module } from '@nestjs/common';
import { GeoModule } from '../geo/geo.module';
import { AdminDoctorStaffController } from './controllers/admin-doctor-staff.controller';
import { DoctorDoctorStaffController } from './controllers/doctor-doctor-staff.controller';
import { AdminDoctorStaffService } from './services/admin-doctor-staff.service';
import { DoctorDoctorStaffService } from './services/doctor-doctor-staff.service';
import { DoctorStaffCommonService } from './services/doctor-staff-common.service';

@Module({
  imports: [GeoModule],
  controllers: [AdminDoctorStaffController, DoctorDoctorStaffController],
  providers: [
    DoctorStaffCommonService,
    AdminDoctorStaffService,
    DoctorDoctorStaffService,
  ],
  exports: [AdminDoctorStaffService, DoctorDoctorStaffService],
})
export class DoctorStaffModule {}
