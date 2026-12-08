import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { IsBdMobile } from '../../shared/validators/is-bd-mobile.decorator';
import { RefDto } from '../../shared/dto/ref.dto';
import { toBoolean } from '../../shared/utils/query-transform';
import { MediaKind, StaffMediaType } from '../../../database/enums';

const GeoId = (): PropertyDecorator => (target, key) => {
  for (const decorate of [
    ApiPropertyOptional({ nullable: true, type: Number }),
    IsOptional(),
    IsInt(),
    Min(1),
  ]) {
    decorate(target, key);
  }
};

export class CreateDoctorStaffDto {
  @ApiProperty() @Type(() => Number) @IsInt() doctorId: number;

  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) name: string;

  @IsOptional() @IsString() @MaxLength(255) nameBN?: string | null;

  @ApiProperty({ example: '01990000002' })
  @IsBdMobile()
  mobile: string;

  @IsOptional() @IsEmail() @MaxLength(255) email?: string | null;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @GeoId() presentDivisionId?: number | null;
  @GeoId() presentDistrictId?: number | null;
  @GeoId() presentAreaId?: number | null;
  @GeoId() presentSubAreaId?: number | null;
  @IsOptional() @IsString() @MaxLength(1000) presentAddress?: string | null;

  @GeoId() permanentDivisionId?: number | null;
  @GeoId() permanentDistrictId?: number | null;
  @GeoId() permanentAreaId?: number | null;
  @GeoId() permanentSubAreaId?: number | null;
  @IsOptional() @IsString() @MaxLength(1000) permanentAddress?: string | null;
}

export class UpdateDoctorStaffDto extends PartialType(
  OmitType(CreateDoctorStaffDto, ['doctorId', 'password'] as const),
) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class DoctorStaffListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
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

export class StaffAddressDto {
  @ApiProperty({ type: Number, nullable: true }) divisionId: number | null;
  @ApiProperty({ type: Number, nullable: true }) districtId: number | null;
  @ApiProperty({ type: Number, nullable: true }) areaId: number | null;
  @ApiProperty({ type: Number, nullable: true }) subAreaId: number | null;
  @ApiProperty({ type: String, nullable: true }) address: string | null;
  @ApiProperty({ type: RefDto, nullable: true }) division: RefDto | null;
  @ApiProperty({ type: RefDto, nullable: true }) district: RefDto | null;
  @ApiProperty({ type: RefDto, nullable: true }) area: RefDto | null;
  @ApiProperty({ type: RefDto, nullable: true }) subArea: RefDto | null;
}

export class StaffMediaResponseDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: StaffMediaType }) type: StaffMediaType;
  @ApiProperty({ enum: MediaKind }) mediaType: MediaKind;
  @ApiProperty({ type: String, nullable: true }) fileName: string | null;
  /** A link that works for ten minutes. */
  @ApiProperty({ type: String, nullable: true }) url: string | null;
  @ApiProperty() createdAt: Date;
}

export class UploadStaffMediaDto {
  @ApiProperty({ enum: StaffMediaType })
  @IsEnum(StaffMediaType)
  type: StaffMediaType;
}

export class DoctorStaffResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() accountId: number;
  @ApiProperty() doctorId: number;
  @ApiProperty({ type: RefDto }) doctor: RefDto;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ type: String, nullable: true }) email: string | null;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  /** A link that works for ten minutes; the signature is private. */
  @ApiProperty({ type: String, nullable: true }) signatureUrl: string | null;
  @ApiProperty({ type: StaffAddressDto }) present: StaffAddressDto;
  @ApiProperty({ type: StaffAddressDto }) permanent: StaffAddressDto;
  @ApiProperty({ type: [StaffMediaResponseDto] })
  media: StaffMediaResponseDto[];
  /** Required documents not uploaded yet (the national ID, both sides). */
  @ApiProperty({ enum: StaffMediaType, isArray: true })
  missingDocuments: StaffMediaType[];
}
