import { Module } from '@nestjs/common';
import { PaymentModule } from '../payment/payment.module';
import { AppointmentHoldService } from './services/appointment-hold.service';
import { AdminAppointmentController } from './controllers/admin-appointment.controller';
import { DoctorAppointmentController } from './controllers/doctor-appointment.controller';
import { PatientAppointmentController } from './controllers/patient-appointment.controller';
import { AppointmentAvailabilityService } from './services/appointment-availability.service';
import { AppointmentBookingService } from './services/appointment-booking.service';
import { AppointmentCommonService } from './services/appointment-common.service';
import { AppointmentFeeService } from './services/appointment-fee.service';
import { AdminAppointmentService } from './services/admin-appointment.service';
import { DoctorAppointmentService } from './services/doctor-appointment.service';
import { PatientAppointmentService } from './services/patient-appointment.service';

@Module({
  imports: [PaymentModule],
  controllers: [
    AdminAppointmentController,
    DoctorAppointmentController,
    PatientAppointmentController,
  ],
  providers: [
    AppointmentAvailabilityService,
    AppointmentFeeService,
    AppointmentBookingService,
    AppointmentHoldService,
    AppointmentCommonService,
    AdminAppointmentService,
    DoctorAppointmentService,
    PatientAppointmentService,
  ],
  exports: [
    AppointmentAvailabilityService,
    AppointmentFeeService,
    AppointmentBookingService,
    AppointmentCommonService,
    AdminAppointmentService,
    DoctorAppointmentService,
    PatientAppointmentService,
  ],
})
export class AppointmentModule {}
