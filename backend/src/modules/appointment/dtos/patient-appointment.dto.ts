import { ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Matches, Max, Min } from 'class-validator';
import { AppointmentStatus } from '../../../database/enums';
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

/** The patient's bookings as an endless list. */
export class PatientAppointmentFeedQueryDto {
  @ApiPropertyOptional({ description: 'Last id of the previous page' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cursor?: number;

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;

  @ApiPropertyOptional({ description: 'Only bookings with this doctor' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  doctorId?: number;

  @ApiPropertyOptional({ enum: AppointmentStatus })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @ApiPropertyOptional({ example: '2026-10-01' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  from?: string;

  @ApiPropertyOptional({ example: '2026-10-31' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  to?: string;
}
