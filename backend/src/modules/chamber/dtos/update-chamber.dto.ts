import { ApiPropertyOptional } from '@nestjs/swagger';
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
import { FeeRuleDto } from './fee-rule.dto';

/** Basic info only. The schedule changes through PUT /:id/schedule. Send null to clear a nullable field. */
export class UpdateChamberDto {
  @ApiPropertyOptional({ enum: ChamberType })
  @IsOptional()
  @IsEnum(ChamberType)
  chamberType?: ChamberType;

  @ApiPropertyOptional({ nullable: true, type: Number })
  @IsOptional()
  @IsInt()
  @Min(1)
  hospitalId?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  divisionId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  districtId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  address?: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string | null;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  nameBN?: string | null;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  addressBN?: string | null;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descriptionBN?: string | null;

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

  @ApiPropertyOptional({ minimum: 1, maximum: 365 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  advanceBookingDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
