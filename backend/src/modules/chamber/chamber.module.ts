import { Module } from '@nestjs/common';
import { AdminChamberController } from './controllers/admin-chamber.controller';
import { DoctorChamberController } from './controllers/doctor-chamber.controller';
import { PatientChamberController } from './controllers/patient-chamber.controller';
import { AdminChamberService } from './services/admin-chamber.service';
import { ChamberChangeLogService } from './services/chamber-change-log.service';
import { ChamberScheduleService } from './services/chamber-schedule.service';
import { ChamberCommonService } from './services/chamber-common.service';
import { DoctorChamberService } from './services/doctor-chamber.service';
import { PatientChamberService } from './services/patient-chamber.service';

@Module({
  controllers: [
    AdminChamberController,
    DoctorChamberController,
    PatientChamberController,
  ],
  providers: [
    ChamberChangeLogService,
    ChamberCommonService,
    ChamberScheduleService,
    AdminChamberService,
    DoctorChamberService,
    PatientChamberService,
  ],
  exports: [
    ChamberChangeLogService,
    ChamberScheduleService,
    AdminChamberService,
    DoctorChamberService,
    PatientChamberService,
  ],
})
export class ChamberModule {}
