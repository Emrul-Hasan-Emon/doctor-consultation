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

/**
 * One body for all four levels. Send the level directly above (district:
 * divisionId, area: districtId, sub area: areaId); higher ones are filled in.
 */
export class CreateGeoDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) name: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  nameBN?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) divisionId?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) districtId?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) areaId?: number;
}

export class UpdateGeoDto extends PartialType(CreateGeoDto) {}

export class GeoParentQueryDto {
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

export class GeoListQueryDto extends PaginationQueryDto {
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

export class GeoDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true, type: String }) nameBN: string | null;
  @ApiProperty() isActive: boolean;
  @ApiPropertyOptional() divisionId?: number;
  @ApiPropertyOptional() districtId?: number;
  @ApiPropertyOptional() areaId?: number;
  @ApiPropertyOptional({ type: RefDto }) division?: RefDto;
  @ApiPropertyOptional({ type: RefDto }) district?: RefDto;
  @ApiPropertyOptional({ type: RefDto }) area?: RefDto;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
