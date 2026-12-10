import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class BulkCancelDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  doctorId: number;

  @ApiProperty({ example: '2026-10-08' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @ApiPropertyOptional({ description: 'Only this chamber; default all' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  chamberId?: number;

  @ApiPropertyOptional({ maxLength: 255, description: 'Shown to the patient' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  reason?: string;

  @ApiPropertyOptional({ description: 'Only list what would be cancelled' })
  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;
}

export class BulkCancelItemDto {
  @ApiProperty() id: number;
  @ApiProperty() slotStartTime: string;
  @ApiProperty() patientName: string;
  @ApiProperty() patientMobile: string;
  @ApiProperty() chamberName: string;
  @ApiProperty() status: string;
}

export class BulkCancelFailureDto {
  @ApiProperty() id: number;
  @ApiProperty() message: string;
}

export class BulkCancelResultDto {
  @ApiProperty() dryRun: boolean;
  @ApiProperty({ description: 'Bookings that can be cancelled' })
  matched: number;
  @ApiProperty() cancelled: number;
  @ApiProperty({ type: [BulkCancelItemDto] }) items: BulkCancelItemDto[];
  @ApiProperty({ type: [BulkCancelFailureDto] })
  failed: BulkCancelFailureDto[];
}

export const BULK_KINDS = ['doctor', 'patient'] as const;
export type BulkKind = (typeof BULK_KINDS)[number];

export class BulkSetActiveDto {
  @ApiProperty({ enum: BULK_KINDS })
  @IsIn(BULK_KINDS)
  kind: BulkKind;

  @ApiProperty({ type: [Number], description: 'At most 100 ids' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  ids: number[];

  @ApiProperty({
    description: 'true switches them on, false switches them off',
  })
  @IsBoolean()
  isActive: boolean;
}

export class BulkSetActiveResultDto {
  @ApiProperty() requested: number;
  @ApiProperty() done: number;
  @ApiProperty({ type: [BulkCancelFailureDto] })
  failed: BulkCancelFailureDto[];
}
