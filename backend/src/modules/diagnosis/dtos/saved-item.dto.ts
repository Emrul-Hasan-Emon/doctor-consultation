import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PrescriptionItemKind } from '../../../database/enums';
import { Trimmed } from '../../shared/utils/trim';

export class SaveItemDto {
  @ApiProperty({ enum: PrescriptionItemKind })
  @IsEnum(PrescriptionItemKind)
  kind: PrescriptionItemKind;

  @Trimmed()
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  text: string;
}

export class SavedItemQueryDto {
  @ApiPropertyOptional({ enum: PrescriptionItemKind })
  @IsOptional()
  @IsEnum(PrescriptionItemKind)
  kind?: PrescriptionItemKind;

  @IsOptional() @IsString() @MaxLength(100) search?: string;
}
