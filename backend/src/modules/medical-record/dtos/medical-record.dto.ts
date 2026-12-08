import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ActorType, DocumentKind } from '../../../database/enums';

/** The text fields sent with an uploaded file. */
export class UploadDocumentDto {
  @ApiPropertyOptional({ description: 'The booking it belongs to' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  appointmentId?: number;

  @ApiPropertyOptional({
    description:
      'The doctor it is for. Taken from the booking when there is one.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  doctorId?: number;

  @ApiPropertyOptional({ description: 'Admin only: the patient' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  patientId?: number;

  @ApiPropertyOptional({ example: 'Blood report' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;
}

/** Cursor paging: send `nextCursor` of the last page as `cursor`. */
export class CursorQueryDto {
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
}

export class DocumentQueryDto extends CursorQueryDto {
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

  @ApiPropertyOptional({ description: 'Doctor and admin: the patient' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  patientId?: number;

  @ApiPropertyOptional({ enum: DocumentKind })
  @IsOptional()
  @IsString()
  kind?: DocumentKind;
}

export class DocumentUploaderDto {
  @ApiProperty({ enum: ActorType, nullable: true }) type: ActorType | null;
  @ApiProperty({ type: String, nullable: true }) name: string | null;
}

export class DocumentDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: DocumentKind }) kind: DocumentKind;
  @ApiProperty({ type: String, nullable: true }) title: string | null;
  @ApiProperty() mimeType: string;
  @ApiProperty() sizeBytes: number;
  @ApiProperty({ description: 'Short-lived link to the file' }) url: string;
  @ApiProperty({ type: Number, nullable: true }) appointmentId: number | null;
  @ApiProperty({ type: Number, nullable: true }) doctorId: number | null;
  @ApiProperty({ type: String, nullable: true }) doctorName: string | null;
  @ApiProperty({ type: DocumentUploaderDto }) uploadedBy: DocumentUploaderDto;
  @ApiProperty() createdAt: Date;
}

export class DocumentPageDto {
  @ApiProperty({ type: [DocumentDto] }) items: DocumentDto[];
  @ApiProperty({ type: Number, nullable: true }) nextCursor: number | null;
}
