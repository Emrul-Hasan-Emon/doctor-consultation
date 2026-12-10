import { Module } from '@nestjs/common';
import { AdminCallController } from './controllers/admin-call.controller';
import { CallWebhookController } from './controllers/call-webhook.controller';
import { DoctorCallController } from './controllers/doctor-call.controller';
import { PatientCallController } from './controllers/patient-call.controller';
import { CALL_PROVIDER } from './providers/call-provider';
import { LiveKitProvider } from './providers/livekit.provider';
import { AdminCallService } from './services/admin-call.service';
import { CallSweepService } from './services/call-sweep.service';
import { CallLogService } from './services/call-log.service';
import { CallService } from './services/call.service';

/** Audio and video calls of online consultations, and the log of each call. */
@Module({
  controllers: [
    AdminCallController,
    DoctorCallController,
    PatientCallController,
    CallWebhookController,
  ],
  providers: [
    CallService,
    CallLogService,
    AdminCallService,
    CallSweepService,
    { provide: CALL_PROVIDER, useClass: LiveKitProvider },
  ],
  exports: [CallService, CallLogService],
})
export class CallModule {}
