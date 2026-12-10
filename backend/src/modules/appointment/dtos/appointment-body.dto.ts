import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { AppointmentStatus, VisitKind } from '../../../database/enums';

export class BookAppointmentDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  patientId: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  doctorId: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  chamberId: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  turnId: number;

  @ApiProperty({ example: '2026-10-08' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'date must be a date in YYYY-MM-DD format',
  })
  date: string;

  @ApiPropertyOptional({ description: 'First free slot when omitted' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  slotNumber?: number;

  @ApiPropertyOptional({
    enum: VisitKind,
    default: VisitKind.CONSULTATION,
    description: 'What the visit is for. It decides the fee.',
  })
  @IsOptional()
  @IsEnum(VisitKind)
  visitKind?: VisitKind;
}

/** Same doctor and patient, so neither is accepted. */
export class RescheduleAppointmentDto extends OmitType(BookAppointmentDto, [
  'patientId',
  'doctorId',
  'visitKind',
] as const) {
  @ApiPropertyOptional({ maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;
}

export class CancelAppointmentDto {
  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  reason?: string;
}

/** Cancelling has its own route, because it carries a reason. */
const CHANGEABLE = [
  AppointmentStatus.CONFIRMED,
  AppointmentStatus.IN_PROGRESS,
  AppointmentStatus.ON_HOLD,
  AppointmentStatus.COMPLETED,
  AppointmentStatus.NO_SHOW,
] as const;

export class UpdateAppointmentStatusDto {
  @ApiProperty({
    enum: CHANGEABLE,
    description:
      'CONFIRMED confirms a request, IN_PROGRESS starts or resumes, ON_HOLD pauses, then COMPLETED or NO_SHOW',
  })
  @IsIn(CHANGEABLE)
  status: (typeof CHANGEABLE)[number];

  @ApiPropertyOptional({
    maxLength: 255,
    description: 'A note kept with this change in the status history',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}

export class AppointmentArrivalDto {
  @ApiProperty({
    description: 'true: the patient has arrived; false: take it back',
  })
  @IsBoolean()
  arrived: boolean;
}
