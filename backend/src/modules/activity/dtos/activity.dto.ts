import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ActorType } from '../../../database/enums';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';

export const ACTIVITY_AREAS = [
  'appointments',
  'sign_in',
  'prescriptions',
  'people',
  'clinic',
  'catalog',
] as const;
export type ActivityArea = (typeof ACTIVITY_AREAS)[number];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export class ActivityListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: ACTIVITY_AREAS,
    description: 'A group of records: appointments, sign in, and so on',
  })
  @IsOptional()
  @IsIn(ACTIVITY_AREAS)
  area?: ActivityArea;

  @ApiPropertyOptional({ example: 'Appointment' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  entityType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  entityId?: number;

  @ApiPropertyOptional({ example: 'appointment.status' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  action?: string;

  @ApiPropertyOptional({ enum: ActorType })
  @IsOptional()
  @IsEnum(ActorType)
  actorType?: ActorType;

  @ApiPropertyOptional({ description: 'With actorType' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  actorId?: number;

  @ApiPropertyOptional({
    description:
      'Only what concerns this doctor: their own actions, their staff, and their appointments (admin only)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  doctorId?: number;

  @ApiPropertyOptional({ example: '2026-12-01', description: 'Dhaka date' })
  @IsOptional()
  @Matches(DATE_RE, { message: 'from must be a date in YYYY-MM-DD format' })
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-31', description: 'Dhaka date' })
  @IsOptional()
  @Matches(DATE_RE, { message: 'to must be a date in YYYY-MM-DD format' })
  to?: string;
}

export class ActivityActorDto {
  @ApiProperty({ enum: ActorType }) type: ActorType;
  @ApiProperty() id: number;
  @ApiProperty({ nullable: true, type: String }) name: string | null;
}

export class ActivityAppointmentDto {
  @ApiProperty() id: number;
  @ApiProperty({ example: '2026-12-08' }) date: string;
  @ApiProperty({ example: '17:00:00' }) startTime: string;
  @ApiProperty() patientId: number;
  @ApiProperty({ nullable: true, type: String }) patientName: string | null;
  @ApiProperty() doctorId: number;
  @ApiProperty({ nullable: true, type: String }) doctorName: string | null;
}

export class ActivityItemDto {
  @ApiProperty() id: number;
  @ApiProperty() at: Date;
  @ApiProperty({ type: ActivityActorDto }) actor: ActivityActorDto;
  @ApiProperty({ nullable: true, type: Number })
  onBehalfOfDoctorId: number | null;
  @ApiProperty({ example: 'appointment.status' }) action: string;
  @ApiProperty({ example: 'Confirmed the appointment' }) label: string;
  @ApiProperty({ nullable: true, type: String }) detail: string | null;
  @ApiProperty({ example: 'Appointment' }) entityType: string;
  @ApiProperty() entityId: number;
  @ApiProperty({ nullable: true, type: String }) ip: string | null;
  @ApiProperty({ nullable: true, type: Object })
  changes: Record<string, unknown> | null;
  @ApiProperty({ nullable: true, type: ActivityAppointmentDto })
  appointment: ActivityAppointmentDto | null;
}
