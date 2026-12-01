import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDefined,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  ALIGNMENTS,
  FIELD_KEYS,
  FIELD_PAGES,
  FONTS,
  PAGE_SIZES,
  SECTION_KEYS,
} from '../../../database/interfaces/prescription-layout';
import type {
  LayoutColumn,
  LayoutField,
  LayoutSection,
  PrescriptionLayout,
} from '../../../database/interfaces/prescription-layout';

/** A position or length on the page, in millimetres. */
const Millimetres = (min = 0, max = 420) =>
  function (target: object, key: string) {
    IsNumber({ maxDecimalPlaces: 2 })(target, key);
    Min(min)(target, key);
    Max(max)(target, key);
    ApiProperty()(target, key);
  };

const FontSize = () =>
  function (target: object, key: string) {
    IsNumber({ maxDecimalPlaces: 1 })(target, key);
    Min(5)(target, key);
    Max(48)(target, key);
    ApiProperty({ description: 'Points' })(target, key);
  };

/** An optional `#rrggbb`. */
const Colour = () =>
  function (target: object, key: string) {
    IsOptional()(target, key);
    Matches(/^#[0-9a-fA-F]{6}$/, { message: `${key} must look like #1a2b3c` })(
      target,
      key,
    );
    ApiPropertyOptional({ example: '#0f766e' })(target, key);
  };

const Font = () =>
  function (target: object, key: string) {
    IsOptional()(target, key);
    IsIn(FONTS)(target, key);
    ApiPropertyOptional({ enum: FONTS })(target, key);
  };

export class LayoutPageDto {
  @ApiProperty({ enum: PAGE_SIZES })
  @IsIn(PAGE_SIZES)
  size: PrescriptionLayout['page']['size'];

  @Millimetres(-30, 30) offsetX: number;
  @Millimetres(-30, 30) offsetY: number;
}

export class LayoutNextDto {
  @Millimetres() top: number;
  @Millimetres(20) height: number;
}

export class LayoutFieldDto implements LayoutField {
  @ApiProperty({ enum: FIELD_KEYS })
  @IsIn(FIELD_KEYS)
  key: LayoutField['key'];

  @Millimetres() x: number;
  @Millimetres() y: number;
  @Millimetres(1) w: number;
  @FontSize() fontSize: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  bold?: boolean;

  @ApiPropertyOptional({ enum: ALIGNMENTS })
  @IsOptional()
  @IsIn(ALIGNMENTS)
  align?: LayoutField['align'];

  @Colour() color?: string;
  @Font() font?: LayoutField['font'];

  @ApiProperty({ enum: FIELD_PAGES })
  @IsIn(FIELD_PAGES)
  pages: LayoutField['pages'];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  text?: string;
}

export class LayoutSectionDto implements LayoutSection {
  @ApiProperty({ enum: SECTION_KEYS })
  @IsIn(SECTION_KEYS)
  key: (typeof SECTION_KEYS)[number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  hideTitle?: boolean;

  @IsOptional() @FontSize() fontSize?: number;
  @Font() font?: LayoutSection['font'];
  @Colour() color?: string;
  @Colour() headingColor?: string;
}

export class LayoutColumnDto implements LayoutColumn {
  @Millimetres() x: number;
  @Millimetres() y: number;
  @Millimetres(15) w: number;
  @Millimetres(20) h: number;
  @FontSize() fontSize: number;
  @Font() font?: LayoutColumn['font'];
  @Colour() color?: string;
  @Colour() headingColor?: string;

  @ApiProperty({ type: [LayoutSectionDto] })
  @IsArray()
  @ArrayMaxSize(SECTION_KEYS.length)
  @ValidateNested({ each: true })
  @Type(() => LayoutSectionDto)
  sections: LayoutSectionDto[];
}

export class PrescriptionLayoutDto implements PrescriptionLayout {
  @ApiProperty({ type: LayoutPageDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => LayoutPageDto)
  page: LayoutPageDto;

  @ApiProperty({ type: LayoutNextDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => LayoutNextDto)
  next: LayoutNextDto;

  @ApiProperty({ type: [LayoutFieldDto] })
  @IsArray()
  @ArrayMaxSize(60)
  @ValidateNested({ each: true })
  @Type(() => LayoutFieldDto)
  fields: LayoutFieldDto[];

  @ApiProperty({ type: [LayoutColumnDto] })
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => LayoutColumnDto)
  columns: LayoutColumnDto[];
}

export class SavePrescriptionTemplateDto {
  @ApiProperty({ type: PrescriptionLayoutDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => PrescriptionLayoutDto)
  layout: PrescriptionLayoutDto;

  @ApiProperty()
  @IsBoolean()
  printBackground: boolean;
}

export class TemplateScopeQueryDto {
  @ApiPropertyOptional({ description: 'Omit for the design of every chamber' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  chamberId?: number;
}

export class CopyPrescriptionTemplateDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  fromDoctorId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  fromChamberId?: number;

  @ApiProperty({ description: 'Take the page images too' })
  @IsBoolean()
  withBackgrounds: boolean;
}

export class TemplateBackgroundQueryDto extends TemplateScopeQueryDto {
  @ApiProperty({ enum: ['first', 'next'] })
  @IsIn(['first', 'next'])
  page: 'first' | 'next';
}
