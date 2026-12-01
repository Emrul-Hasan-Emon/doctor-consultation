import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PrescriptionItemKind } from '../../../database/enums';
import { Trimmed } from '../../shared/utils/trim';

export const GENDERS = ['Male', 'Female', 'Other'] as const;

export class PrescriptionItemInputDto {
  @ApiProperty({ enum: PrescriptionItemKind })
  @IsEnum(PrescriptionItemKind)
  kind: PrescriptionItemKind;

  @Trimmed()
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  text: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  code?: string | null;
}

/** What a medicine line says, on a prescription or in a doctor's saved list. */
export class MedicineInputDto {
  @ApiPropertyOptional({ nullable: true, type: Number })
  @IsOptional()
  @IsInt()
  @Min(1)
  medicineId?: number | null;

  @Trimmed()
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  brandName: string;

  @IsOptional() @IsString() @MaxLength(1024) genericName?: string | null;
  @IsOptional() @IsString() @MaxLength(255) manufacturer?: string | null;
  @IsOptional() @IsString() @MaxLength(1024) strength?: string | null;
  @IsOptional() @IsString() @MaxLength(100) dosage?: string | null;
  @IsOptional() @IsString() @MaxLength(100) dar?: string | null;
  @IsOptional() @IsString() @MaxLength(255) frequency?: string | null;
  @IsOptional() @IsString() @MaxLength(255) duration?: string | null;
  @IsOptional() @IsString() @MaxLength(500) instruction?: string | null;
  @IsOptional() @IsBoolean() isChronic?: boolean;
}

export class PatientDetailsInputDto {
  @Trimmed()
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  fullName: string;

  @IsOptional() @IsString() @MaxLength(20) mobile?: string;

  @ApiPropertyOptional({ enum: GENDERS })
  @IsOptional()
  @IsIn(GENDERS)
  gender?: (typeof GENDERS)[number];

  @IsOptional() @IsInt() @Min(0) @Max(150) age?: number;

  @ApiPropertyOptional({ description: 'kg' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(500)
  weight?: number;

  @ApiPropertyOptional({ description: 'cm' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(300)
  height?: number;
}

/** The whole draft: what is sent replaces what is stored. */
export class SaveDiagnosisDto {
  @ApiProperty({ type: [PrescriptionItemInputDto] })
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemInputDto)
  items: PrescriptionItemInputDto[];

  @ApiProperty({ type: [MedicineInputDto] })
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => MedicineInputDto)
  medicines: MedicineInputDto[];

  @ApiPropertyOptional({ nullable: true, type: Number })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  followUpDay?: number | null;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  followUpComment?: string | null;

  @ApiPropertyOptional({ type: PatientDetailsInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => PatientDetailsInputDto)
  patientDetails?: PatientDetailsInputDto;
}
