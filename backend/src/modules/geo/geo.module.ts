import { Module } from '@nestjs/common';
import { AdminGeoController } from './controllers/admin-geo.controller';
import { DoctorGeoController } from './controllers/doctor-geo.controller';
import { PatientGeoController } from './controllers/patient-geo.controller';
import { AdminGeoService } from './services/admin-geo.service';
import { DoctorGeoService } from './services/doctor-geo.service';
import { PatientGeoService } from './services/patient-geo.service';
import { GeoCommonService } from './services/geo-common.service';

@Module({
  controllers: [AdminGeoController, DoctorGeoController, PatientGeoController],
  providers: [
    AdminGeoService,
    DoctorGeoService,
    PatientGeoService,
    GeoCommonService,
  ],
  exports: [GeoCommonService],
})
export class GeoModule {}
