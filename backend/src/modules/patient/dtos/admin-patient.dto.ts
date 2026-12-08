import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { IsBdMobile } from '../../shared/validators/is-bd-mobile.decorator';
import { ActorType } from '../../../database/enums';
import { RefDto } from '../../shared/dto/ref.dto';
import { toBoolean } from '../../shared/utils/query-transform';

export class CreatePatientDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) name: string;

  @IsOptional() @IsString() @MaxLength(255) nameBN?: string | null;

  @ApiProperty({ example: '01990000003' })
  @IsBdMobile()
  mobile: string;

  @ApiProperty() @Type(() => Number) @IsInt() divisionId: number;

  @ApiProperty() @Type(() => Number) @IsInt() districtId: number;

  @IsOptional() @IsString() address?: string | null;

  @IsOptional() @IsString() addressBN?: string | null;

  @ApiProperty({ type: [Number], minItems: 1 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  doctorIds: number[];
}

export class UpdatePatientDto extends PartialType(
  OmitType(CreatePatientDto, ['doctorIds'] as const),
) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class PatientListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  divisionId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  districtId?: number;

  @ApiPropertyOptional({ description: 'Linked (active link) doctor' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  doctorId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isActive?: boolean;
}

export class SetPatientDoctorsDto {
  @ApiProperty({ type: [Number], minItems: 1 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  doctorIds: number[];
}

export class AddPatientDoctorDto {
  @ApiProperty() @Type(() => Number) @IsInt() doctorId: number;
}

export class PatientDoctorRefDto {
  @ApiProperty() doctorId: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
}

export class PatientResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() accountId: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ type: Number, nullable: true }) divisionId: number | null;
  @ApiProperty({ type: Number, nullable: true }) districtId: number | null;
  @ApiProperty({ type: RefDto, nullable: true }) division: RefDto | null;
  @ApiProperty({ type: RefDto, nullable: true }) district: RefDto | null;
  @ApiProperty({ type: String, nullable: true }) address: string | null;
  @ApiProperty({ type: String, nullable: true }) addressBN: string | null;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ enum: ActorType }) createdByType: ActorType;
  @ApiProperty({ type: [PatientDoctorRefDto] }) doctors: PatientDoctorRefDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class PatientDoctorItemDto {
  @ApiProperty() linkId: number;
  @ApiProperty() doctorId: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ type: RefDto, nullable: true }) speciality: RefDto | null;
  @ApiProperty() isActive: boolean;
  @ApiProperty() linkedAt: Date;
}
