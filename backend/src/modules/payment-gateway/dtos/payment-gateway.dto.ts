import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { toBoolean } from '../../shared/utils/query-transform';

const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreatePaymentGatewayDto {
  @ApiProperty({ description: 'Must be unique, ignoring capital letters' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePaymentGatewayDto extends PartialType(
  CreatePaymentGatewayDto,
) {}

export class PaymentGatewayListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isActive?: boolean;
}

export class PaymentGatewayDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ description: 'Made from the name, kept when it is renamed' })
  slug: string;
  @ApiProperty({ nullable: true, type: String }) iconPath: string | null;
  @ApiProperty({ nullable: true, type: String }) iconUrl: string | null;
  @ApiProperty({ nullable: true, type: String }) description: string | null;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiProperty({ nullable: true, type: String }) creatorName: string | null;
  @ApiProperty({ nullable: true, type: String }) updaterName: string | null;
}

export class PaymentGatewayOptionDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
}
