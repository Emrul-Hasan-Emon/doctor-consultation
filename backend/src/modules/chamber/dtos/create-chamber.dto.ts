import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  ChamberPaymentMode,
  ChamberType,
  ReportSerialMode,
} from '../../../database/enums';
import { ChamberDayInputDto } from './chamber-schedule-input.dto';
import { FeeRuleDto } from './fee-rule.dto';

export class CreateChamberDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  doctorId: number;

  @ApiProperty({ enum: ChamberType })
  @IsEnum(ChamberType)
  chamberType: ChamberType;

  @ApiPropertyOptional({
    description: 'Required for HOSPITAL, forbidden for SELF',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  hospitalId?: number;

  @ApiPropertyOptional({ description: 'Required unless ONLINE' })
  @IsOptional()
  @IsInt()
  @Min(1)
  divisionId?: number;

  @ApiPropertyOptional({ description: 'Required unless ONLINE' })
  @IsOptional()
  @IsInt()
  @Min(1)
  districtId?: number;

  @ApiPropertyOptional({ description: 'Required unless ONLINE' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  address?: string;

  @ApiPropertyOptional({
    minimum: 0,
    description: 'Defaults to the doctor fee',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  fee?: number;

  @ApiPropertyOptional({
    description: 'Off: a report show is free. On: its fee comes from feeRules.',
  })
  @IsOptional()
  @IsBoolean()
  chargesReportFee?: boolean;

  @ApiPropertyOptional({
    enum: ChamberPaymentMode,
    default: ChamberPaymentMode.CASH_OR_ADVANCE,
    description:
      'CASH_ONLY: pay at the chamber. CASH_OR_ADVANCE: patients may pay online in advance too. ADVANCE_ONLY: patients must pay online to keep their booking.',
  })
  @IsOptional()
  @IsEnum(ChamberPaymentMode)
  paymentMode?: ChamberPaymentMode;

  @ApiPropertyOptional({ enum: ReportSerialMode })
  @IsOptional()
  @IsEnum(ReportSerialMode)
  reportSerialMode?: ReportSerialMode;

  @ApiPropertyOptional({
    type: [FeeRuleDto],
    description: 'Replaces every fee time frame. Leave out to keep them.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => FeeRuleDto)
  feeRules?: FeeRuleDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  nameBN?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  addressBN?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descriptionBN?: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 365, default: 30 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  advanceBookingDays?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ type: [ChamberDayInputDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(7)
  @ValidateNested({ each: true })
  @Type(() => ChamberDayInputDto)
  days?: ChamberDayInputDto[];
}
