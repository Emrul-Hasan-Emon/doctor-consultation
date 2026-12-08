import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { DoctorStatus, Weekday } from '../../../database/enums';
import { AuditInfoDto } from '../../shared/dto/audit-info.dto';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { RefDto } from '../../shared/dto/ref.dto';
import { toBoolean } from '../../shared/utils/query-transform';
import { IsBdMobile } from '../../shared/validators/is-bd-mobile.decorator';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** A list of related ids, first one first. */
const IdList = (): PropertyDecorator => (target, key) => {
  for (const decorate of [
    ApiPropertyOptional({ type: [Number] }),
    IsOptional(),
    IsArray(),
    ArrayMaxSize(20),
    ArrayUnique(),
    IsInt({ each: true }),
    Min(1, { each: true }),
  ]) {
    decorate(target, key);
  }
};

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

export class CreateDoctorDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) name: string;

  @IsOptional() @IsString() @MaxLength(255) nameBN?: string | null;

  @ApiProperty({ example: '01990000001' })
  @IsBdMobile()
  mobile: string;

  @IsOptional() @IsEmail() @MaxLength(255) email?: string | null;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  /** The first speciality is the primary one. */
  @IdList() specialityIds?: number[];
  @IdList() degreeIds?: number[];
  @IdList() hospitalIds?: number[];

  @ApiPropertyOptional({ enum: DoctorStatus, default: DoctorStatus.PENDING })
  @IsOptional()
  @IsEnum(DoctorStatus)
  status?: DoctorStatus;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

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

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) experience?: number | null;

  @IsOptional() @IsString() @MaxLength(100) bmdcCode?: string | null;

  @ApiPropertyOptional({ example: '2030-12-31', nullable: true })
  @IsOptional()
  @Matches(DATE_RE, { message: 'bmdcExpiryDate must be YYYY-MM-DD' })
  bmdcExpiryDate?: string | null;

  @IsOptional() @IsString() @MaxLength(255) workingAt?: string | null;

  @IsOptional() @IsString() workingAtBN?: string | null;

  @IsOptional() @IsString() biography?: string | null;

  @IsOptional() @IsString() biographyBN?: string | null;

  @ApiPropertyOptional({ minimum: 1, maximum: 240, default: 15 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(240)
  consultationDurationMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  defaultFollowUpDays?: number | null;

  @ApiPropertyOptional({ minimum: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  fee?: number;

  @ApiPropertyOptional({ minimum: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  followupFee?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 100, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  commission?: number | null;

  @ApiPropertyOptional({ minimum: 0, maximum: 100, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  followupCommission?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;

  @ApiPropertyOptional({
    enum: Weekday,
    isArray: true,
    nullable: true,
    description: '0 = Saturday ... 6 = Friday',
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(Weekday, { each: true })
  workDays?: Weekday[] | null;
}

export class UpdateDoctorDto extends PartialType(
  OmitType(CreateDoctorDto, ['password'] as const),
) {}

export class DoctorListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  specialityId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  degreeId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  hospitalId?: number;

  @ApiPropertyOptional({ enum: DoctorStatus })
  @IsOptional()
  @IsEnum(DoctorStatus)
  status?: DoctorStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isActive?: boolean;
}

export class DoctorOptionsQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export class DoctorOptionDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty({ type: String, nullable: true }) specialityName: string | null;
}

export class DoctorListItemDto {
  @ApiProperty() id: number;
  @ApiProperty() accountId: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ type: String, nullable: true }) email: string | null;
  @ApiProperty({ type: String, nullable: true }) profilePicPath: string | null;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  @ApiProperty({ type: [Number] }) specialityIds: number[];
  @ApiProperty({ type: [Number] }) degreeIds: number[];
  @ApiProperty({ type: [Number] }) hospitalIds: number[];
  @ApiProperty({ type: [RefDto] }) specialities: RefDto[];
  @ApiProperty({ type: [RefDto] }) degrees: RefDto[];
  @ApiProperty({ type: [RefDto] }) hospitals: RefDto[];
  @ApiProperty({ enum: DoctorStatus }) status: DoctorStatus;
  @ApiProperty() isActive: boolean;
  @ApiProperty() accountActive: boolean;
  @ApiProperty({ type: Number, nullable: true }) experience: number | null;
  @ApiProperty({ type: String, nullable: true }) bmdcCode: string | null;
  @ApiProperty({ type: String, nullable: true }) bmdcExpiryDate: string | null;
  @ApiProperty({ type: String, nullable: true }) workingAt: string | null;
  @ApiProperty() consultationDurationMinutes: number;
  @ApiProperty({ type: Number, nullable: true }) defaultFollowUpDays:
    number | null;
  @ApiProperty() fee: number;
  @ApiProperty() followupFee: number;
  @ApiProperty({ type: Number, nullable: true }) commission: number | null;
  @ApiProperty() followupCommission: number;
  @ApiProperty() isVisible: boolean;
  @ApiProperty({ enum: Weekday, isArray: true, nullable: true })
  workDays: Weekday[] | null;
  @ApiProperty() patientCount: number;
  @ApiProperty() staffCount: number;
  @ApiProperty() chamberCount: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiProperty({ type: AuditInfoDto }) audit: AuditInfoDto;
}

export class DoctorAddressDto {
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

export class DoctorResponseDto extends DoctorListItemDto {
  /** What a patient types in the app to ask to join this doctor. */
  @ApiProperty({ type: String, nullable: true }) accessKey: string | null;
  @ApiProperty({ type: String, nullable: true }) signaturePath: string | null;
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Expires after a few minutes',
  })
  signatureUrl: string | null;
  @ApiProperty({ type: String, nullable: true }) workingAtBN: string | null;
  @ApiProperty({ type: String, nullable: true }) biography: string | null;
  @ApiProperty({ type: String, nullable: true }) biographyBN: string | null;
  @ApiProperty({ type: DoctorAddressDto }) present: DoctorAddressDto;
  @ApiProperty({ type: DoctorAddressDto }) permanent: DoctorAddressDto;
}

export class DoctorPatientItemDto {
  @ApiProperty() linkId: number;
  @ApiProperty() patientId: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  @ApiProperty({ type: RefDto, nullable: true }) division: RefDto | null;
  @ApiProperty({ type: RefDto, nullable: true }) district: RefDto | null;
  @ApiProperty() linkedAt: Date;
}
