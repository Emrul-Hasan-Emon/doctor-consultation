import { ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { BookAppointmentDto } from './appointment-body.dto';
import {
  AppointmentListQueryDto,
  AvailabilityQueryDto,
} from './appointment-query.dto';

// The doctor is always the one in the token, so none of these accept a
// `doctorId`: the validation pipe refuses it.

export class DoctorAppointmentListQueryDto extends OmitType(
  AppointmentListQueryDto,
  ['doctorId'] as const,
) {
  @ApiPropertyOptional({
    enum: ['asc', 'desc'],
    default: 'desc',
    description: 'Order of the days',
  })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
}

export class DoctorAvailabilityQueryDto extends OmitType(AvailabilityQueryDto, [
  'doctorId',
] as const) {}

export class DoctorBookAppointmentDto extends OmitType(BookAppointmentDto, [
  'doctorId',
] as const) {}
