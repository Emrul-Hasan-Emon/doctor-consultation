import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { LinkApproval } from '../../../database/enums';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { RefDto } from '../../shared/dto/ref.dto';

export class JoinDoctorDto {
  @ApiProperty({
    example: 'K7M2PQ',
    description: 'The six characters the doctor gave',
  })
  @IsString()
  @MaxLength(20)
  key: string;
}

export class PatientRequestQueryDto extends PaginationQueryDto {
  /** Admin only; a doctor always sees their own. */
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  doctorId?: number;

  /** PENDING unless asked otherwise. */
  @ApiPropertyOptional({ enum: LinkApproval })
  @IsOptional()
  @IsEnum(LinkApproval)
  approval?: LinkApproval;
}

export class PatientRequestDto {
  @ApiProperty() id: number;
  @ApiProperty() patientId: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  @ApiProperty({ type: RefDto }) doctor: RefDto;
  @ApiProperty({ enum: LinkApproval }) approval: LinkApproval;
  @ApiProperty() requestedAt: Date;
}

/** What the patient sees of their own requests. */
export class MyRequestDto {
  @ApiProperty() id: number;
  @ApiProperty({ type: RefDto }) doctor: RefDto;
  @ApiProperty({ enum: LinkApproval }) approval: LinkApproval;
  @ApiProperty() requestedAt: Date;
}
