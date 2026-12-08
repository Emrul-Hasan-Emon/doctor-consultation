import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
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
} from 'class-validator';
import { Gender } from '../../../database/enums';
import { IsCalendarDate } from '../../shared/validators/is-calendar-date.decorator';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export class PatientProfileDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  @ApiProperty({ type: Number, nullable: true }) divisionId: number | null;
  @ApiProperty({ type: Number, nullable: true }) districtId: number | null;
  @ApiProperty({ type: String, nullable: true }) division: string | null;
  @ApiProperty({ type: String, nullable: true }) district: string | null;
  @ApiProperty({ type: String, nullable: true }) address: string | null;
  @ApiProperty({ type: String, nullable: true }) addressBN: string | null;
  @ApiProperty({ enum: Gender, nullable: true }) gender: Gender | null;
  @ApiProperty({ type: String, nullable: true, example: '1990-05-17' })
  dateOfBirth: string | null;
  @ApiProperty({ type: Number, nullable: true, description: 'Whole years' })
  age: number | null;
  @ApiProperty({ type: Number, nullable: true, description: 'cm' })
  heightCm: number | null;
  @ApiProperty({ type: Number, nullable: true, description: 'kg' })
  weightKg: number | null;
  @ApiProperty({ type: String, nullable: true }) bloodGroup: string | null;
  @ApiProperty({
    description:
      'False for a new patient who has not yet given their name; the app asks for it.',
  })
  profileComplete: boolean;
}

/** Everything a patient may change about themselves. The mobile is not here. */
export class UpdateMyProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  nameBN?: string | null;

  @ApiPropertyOptional({ enum: Gender })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender | null;

  @ApiPropertyOptional({ example: '1990-05-17' })
  @IsOptional()
  @IsCalendarDate()
  dateOfBirth?: string | null;

  @ApiPropertyOptional({ description: 'cm' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(30)
  @Max(260)
  heightCm?: number | null;

  @ApiPropertyOptional({ description: 'kg' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(1)
  @Max(500)
  weightKg?: number | null;

  @ApiPropertyOptional({ enum: BLOOD_GROUPS })
  @IsOptional()
  @IsIn(BLOOD_GROUPS)
  bloodGroup?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  divisionId?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  districtId?: number | null;

  @ApiPropertyOptional() @IsOptional() @IsString() address?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() addressBN?: string | null;
}
