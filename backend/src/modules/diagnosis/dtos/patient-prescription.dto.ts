import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PatientPrescriptionQueryDto {
  @ApiPropertyOptional({ description: 'Last id of the previous page' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cursor?: number;

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  doctorId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  appointmentId?: number;
}

export class PatientPrescriptionItemDto {
  @ApiProperty() id: number;
  @ApiProperty() appointmentId: number;
  @ApiProperty({ description: '1 for the first prescription of a visit' })
  sequence: number;
  @ApiProperty() doctorId: number;
  @ApiProperty() doctorName: string;
  @ApiProperty({ type: String, nullable: true }) doctorNameBN: string | null;
  @ApiProperty({ type: String, nullable: true }) doctorPicUrl: string | null;
  @ApiProperty() appointmentDate: string;
  @ApiProperty({ type: Date, nullable: true }) completedAt: Date | null;
  @ApiProperty({ type: String, nullable: true }) followUpDate: string | null;
}

export class PatientPrescriptionPageDto {
  @ApiProperty({ type: [PatientPrescriptionItemDto] })
  items: PatientPrescriptionItemDto[];
  @ApiProperty({ type: Number, nullable: true }) nextCursor: number | null;
}
