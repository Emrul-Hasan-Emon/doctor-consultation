import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { MenstrualCycle, ReportedBy } from '../../../database/enums';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export enum HistoryType {
  VITALS = 'vitals',
  PAST_ILLNESS = 'past-illness',
  DRUG = 'drug-history',
  FAMILY = 'family-history',
  MENSTRUAL = 'menstrual-history',
}

export class VitalsDto {
  @ApiPropertyOptional({ example: '120/80' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  bloodPressure?: string;

  @IsOptional() @IsString() @MaxLength(20) pulseRate?: string;
  @IsOptional() @IsString() @MaxLength(20) temperature?: string;
  @IsOptional() @IsString() @MaxLength(20) respiratoryRate?: string;
  @IsOptional() @IsString() @MaxLength(20) spo2?: string;
}

export class PastIllnessDto {
  @IsString() @IsNotEmpty() @MaxLength(1000) illness: string;

  @ApiPropertyOptional({ enum: ReportedBy })
  @IsOptional()
  @IsEnum(ReportedBy)
  reportedBy?: ReportedBy;
}

export class DrugHistoryDto {
  @IsString() @IsNotEmpty() @MaxLength(1000) drug: string;

  @ApiPropertyOptional({ enum: ReportedBy })
  @IsOptional()
  @IsEnum(ReportedBy)
  reportedBy?: ReportedBy;
}

export class FamilyHistoryDto {
  @IsString() @IsNotEmpty() @MaxLength(1000) history: string;
}

export class MenstrualHistoryDto {
  @ApiPropertyOptional({ description: 'Last menstrual period' })
  @IsOptional()
  @Matches(DATE, { message: 'lmp must be YYYY-MM-DD' })
  lmp?: string;

  @ApiPropertyOptional({ description: 'Expected delivery date' })
  @IsOptional()
  @Matches(DATE, { message: 'edd must be YYYY-MM-DD' })
  edd?: string;

  @IsOptional() @IsString() @MaxLength(50) para?: string;
  @IsOptional() @IsInt() @Min(0) @Max(30) gravida?: number;
  @IsOptional() @IsString() @MaxLength(50) alc?: string;
  @IsOptional() @IsString() @MaxLength(100) marriedFor?: string;

  @ApiPropertyOptional({ enum: MenstrualCycle })
  @IsOptional()
  @IsEnum(MenstrualCycle)
  menstrualCycle?: MenstrualCycle;
}
