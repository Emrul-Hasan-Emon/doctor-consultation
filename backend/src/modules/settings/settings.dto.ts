import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { SETTINGS } from './settings.definition';

export class SettingsDto {
  @ApiProperty() clinicName: string;
  @ApiProperty() callRingSeconds: number;
}

export class UpdateSettingsDto {
  @ApiPropertyOptional({ maxLength: SETTINGS.clinicName.maxLength })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(SETTINGS.clinicName.maxLength!)
  clinicName?: string;

  @ApiPropertyOptional({
    minimum: SETTINGS.callRingSeconds.min,
    maximum: SETTINGS.callRingSeconds.max,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(SETTINGS.callRingSeconds.min!)
  @Max(SETTINGS.callRingSeconds.max!)
  callRingSeconds?: number;
}
