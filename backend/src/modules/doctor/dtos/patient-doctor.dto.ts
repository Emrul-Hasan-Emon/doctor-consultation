import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { RefDto } from '../../shared/dto/ref.dto';

export class PatientDoctorDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  @ApiProperty({ type: [RefDto] }) specialities: RefDto[];
  @ApiProperty({ type: [RefDto] }) degrees: RefDto[];
  @ApiProperty({ type: String, nullable: true }) workingAt: string | null;
  @ApiProperty({ type: String, nullable: true }) workingAtBN: string | null;
  @ApiProperty({ type: Number, nullable: true }) experience: number | null;
  @ApiProperty({ type: String, nullable: true }) biography: string | null;
  @ApiProperty({ type: String, nullable: true }) biographyBN: string | null;
  @ApiProperty({ description: 'False when the doctor takes no new bookings' })
  canBook: boolean;
}

export class PatientDoctorPageDto {
  @ApiProperty({ type: [PatientDoctorDto] }) items: PatientDoctorDto[];
  @ApiProperty({ type: Number, nullable: true }) nextCursor: number | null;
}

export class PatientDoctorBrowseQueryDto {
  @ApiPropertyOptional({ description: 'Last id of the previous page' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cursor?: number;

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;

  @ApiPropertyOptional({ description: 'Part of the name' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ description: 'Only doctors of this speciality' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  specialityId?: number;
}
