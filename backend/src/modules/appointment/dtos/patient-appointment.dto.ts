import { OmitType } from '@nestjs/swagger';
import { BookAppointmentDto } from './appointment-body.dto';
import {
  AppointmentListQueryDto,
  AvailabilityQueryDto,
  FeeQuoteQueryDto,
} from './appointment-query.dto';

// The patient and the doctor come from the token, so none of these accept a
// `patientId` or `doctorId`: the validation pipe refuses them.

export class PatientAppointmentListQueryDto extends OmitType(
  AppointmentListQueryDto,
  ['patientId', 'doctorId', 'search'] as const,
) {}

export class PatientAvailabilityQueryDto extends OmitType(
  AvailabilityQueryDto,
  ['doctorId'] as const,
) {}

export class PatientFeeQuoteQueryDto extends OmitType(FeeQuoteQueryDto, [
  'patientId',
] as const) {}

export class PatientBookAppointmentDto extends OmitType(BookAppointmentDto, [
  'patientId',
  'doctorId',
] as const) {}
