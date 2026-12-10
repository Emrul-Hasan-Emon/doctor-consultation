import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Min } from 'class-validator';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export class SummaryQueryDto {
  @ApiProperty({ example: '2026-10-01', description: 'First day' })
  @Matches(DATE_RE, { message: 'from must be YYYY-MM-DD' })
  from: string;

  @ApiProperty({ example: '2026-10-31', description: 'Last day' })
  @Matches(DATE_RE, { message: 'to must be YYYY-MM-DD' })
  to: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  doctorId?: number;
}

export class SummaryCountsDto {
  @ApiProperty() total: number;
  @ApiProperty() completed: number;
  @ApiProperty() cancelled: number;
  @ApiProperty() noShow: number;
  @ApiProperty({ description: 'Still to happen or in progress' })
  open: number;
  @ApiProperty({ description: 'Fees of completed visits' }) fees: number;
}

export class SummaryByDoctorDto extends SummaryCountsDto {
  @ApiProperty() doctorId: number;
  @ApiProperty() doctorName: string;
}

export class SummaryByDayDto extends SummaryCountsDto {
  @ApiProperty() date: string;
}

export class AppointmentSummaryReportDto {
  @ApiProperty() from: string;
  @ApiProperty() to: string;
  @ApiProperty({ type: SummaryCountsDto }) totals: SummaryCountsDto;
  @ApiProperty({ type: [SummaryByDoctorDto] }) byDoctor: SummaryByDoctorDto[];
  @ApiProperty({ type: [SummaryByDayDto] }) byDay: SummaryByDayDto[];
}
