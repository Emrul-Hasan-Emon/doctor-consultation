import { Module } from '@nestjs/common';
import { AdminActivityController } from './controllers/admin-activity.controller';
import { DoctorActivityController } from './controllers/doctor-activity.controller';
import { ActivityCommonService } from './services/activity-common.service';
import { AdminActivityService } from './services/admin-activity.service';
import { DoctorActivityService } from './services/doctor-activity.service';

@Module({
  controllers: [AdminActivityController, DoctorActivityController],
  providers: [
    ActivityCommonService,
    AdminActivityService,
    DoctorActivityService,
  ],
  exports: [AdminActivityService],
})
export class ActivityModule {}
