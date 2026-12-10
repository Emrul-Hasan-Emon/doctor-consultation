import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Matches, Min } from 'class-validator';
import { CallKind, CallStatus } from '../../../database/enums';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { CallSessionDto } from './call.dto';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export class AdminCallListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: CallStatus })
  @IsOptional()
  @IsEnum(CallStatus)
  status?: CallStatus;

  @ApiPropertyOptional({ enum: CallKind })
  @IsOptional()
  @IsEnum(CallKind)
  kind?: CallKind;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  doctorId?: number;

  @ApiPropertyOptional({
    example: '2026-10-01',
    description: 'Started on or after',
  })
  @IsOptional()
  @Matches(DATE_RE, { message: 'from must be YYYY-MM-DD' })
  from?: string;

  @ApiPropertyOptional({
    example: '2026-10-31',
    description: 'Started on or before',
  })
  @IsOptional()
  @Matches(DATE_RE, { message: 'to must be YYYY-MM-DD' })
  to?: string;
}

export class AdminCallItemDto extends CallSessionDto {
  @ApiProperty() doctorId: number;
  @ApiProperty() doctorName: string;
  @ApiProperty() patientId: number;
  @ApiProperty() patientName: string;
}

export class CallOverviewDto {
  @ApiProperty({ description: 'Ringing or in progress right now' })
  live: number;
  @ApiProperty({ description: 'Attempts started today' }) today: number;
  @ApiProperty() answeredToday: number;
  @ApiProperty() missedToday: number;
  @ApiProperty({ description: 'Rejected, cancelled or failed today' })
  otherToday: number;
  @ApiProperty({ description: "Talk time of today's answered calls" })
  talkSecondsToday: number;
  @ApiProperty({
    description:
      "Share of today's attempts that were answered, 0 to 100; null with no attempts",
    nullable: true,
  })
  answerRate: number | null;
}
