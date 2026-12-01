import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { MenstrualCycle, ReportedBy } from '../../../database/enums';
import { Trimmed } from '../../shared/utils/trim';
import { IsCalendarDate } from '../../shared/validators/is-calendar-date.decorator';

export enum HistoryType {
  VITALS = 'vitals',
  PAST_ILLNESS = 'past-illness',
  DRUG = 'drug-history',
  FAMILY = 'family-history',
  MENSTRUAL = 'menstrual-history',
}

export class VitalsDto {
  @Trimmed()
  @ApiPropertyOptional({ example: '120/80' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  bloodPressure?: string;

  @Trimmed()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  pulseRate?: string;
  @Trimmed()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  temperature?: string;
  @Trimmed()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  respiratoryRate?: string;
  @Trimmed()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  spo2?: string;
}

export class PastIllnessDto {
  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  illness: string;

  @ApiPropertyOptional({ enum: ReportedBy })
  @IsOptional()
  @IsEnum(ReportedBy)
  reportedBy?: ReportedBy;
}

export class DrugHistoryDto {
  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  drug: string;

  @ApiPropertyOptional({ enum: ReportedBy })
  @IsOptional()
  @IsEnum(ReportedBy)
  reportedBy?: ReportedBy;
}

export class FamilyHistoryDto {
  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  history: string;
}

export class MenstrualHistoryDto {
  @ApiPropertyOptional({ description: 'Last menstrual period' })
  @IsOptional()
  @IsCalendarDate()
  lmp?: string;

  @ApiPropertyOptional({ description: 'Expected delivery date' })
  @IsOptional()
  @IsCalendarDate()
  edd?: string;

  @Trimmed()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  para?: string;
  @IsOptional() @IsInt() @Min(0) @Max(30) gravida?: number;
  @Trimmed()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  alc?: string;
  @Trimmed()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  marriedFor?: string;

  @ApiPropertyOptional({ enum: MenstrualCycle })
  @IsOptional()
  @IsEnum(MenstrualCycle)
  menstrualCycle?: MenstrualCycle;
}
