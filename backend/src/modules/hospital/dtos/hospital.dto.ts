import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { RefDto } from '../../shared/dto/ref.dto';
import { toBoolean } from '../../shared/utils/query-transform';

export class CreateHospitalDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) name: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  nameBN?: string | null;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  address?: string | null;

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

  @ApiProperty() @IsInt() @Min(1) divisionId: number;

  @ApiProperty({ description: 'Must belong to divisionId' })
  @IsInt()
  @Min(1)
  districtId: number;

  @ApiPropertyOptional({ nullable: true, type: Number })
  @IsOptional()
  @IsInt()
  @Min(1)
  areaId?: number | null;

  @ApiPropertyOptional({ nullable: true, type: Number })
  @IsOptional()
  @IsInt()
  @Min(1)
  subAreaId?: number | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateHospitalDto extends PartialType(CreateHospitalDto) {}

export class HospitalListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  divisionId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  districtId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  areaId?: number;
}

export class HospitalDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true, type: String }) nameBN: string | null;
  @ApiProperty({ nullable: true, type: String }) imagePath: string | null;
  @ApiProperty({ nullable: true, type: String }) imageUrl: string | null;
  @ApiProperty({ nullable: true, type: String }) address: string | null;
  @ApiProperty({ nullable: true, type: String }) addressBN: string | null;
  @ApiProperty({ nullable: true, type: String }) description: string | null;
  @ApiProperty({ nullable: true, type: String }) descriptionBN: string | null;
  @ApiProperty() isActive: boolean;
  @ApiProperty() divisionId: number;
  @ApiProperty() districtId: number;
  @ApiProperty({ nullable: true, type: Number }) areaId: number | null;
  @ApiProperty({ nullable: true, type: Number }) subAreaId: number | null;
  @ApiProperty({ type: RefDto }) division: RefDto;
  @ApiProperty({ type: RefDto }) district: RefDto;
  @ApiProperty({ nullable: true, type: RefDto }) area: RefDto | null;
  @ApiProperty({ nullable: true, type: RefDto }) subArea: RefDto | null;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
