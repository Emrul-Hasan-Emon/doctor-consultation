import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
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
  @ApiPropertyOptional({
    description: 'Also share it with this booking (needed for a doctor)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  appointmentId?: number;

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

  @ApiPropertyOptional({ example: 'Taken on 3 May, fasting' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;
}

/** Change the title and note of a document in the bag. */
export class UpdateDocumentDto {
  @ApiPropertyOptional({ nullable: true, example: 'Blood report' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;
}

/** Share bag documents with a booking. */
export class AttachDocumentsDto {
  @ApiProperty({ type: [Number], example: [1, 2] })
  @IsArray()
  @ArrayMaxSize(20)
  @ArrayUnique()
  @IsInt({ each: true })
  documentIds: number[];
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

/** A booking a document is shared with. */
export class DocumentBookingDto {
  @ApiProperty() appointmentId: number;
  @ApiProperty() appointmentDate: string;
  @ApiProperty() doctorId: number;
  @ApiProperty() doctorName: string;
}

export class DocumentDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: DocumentKind }) kind: DocumentKind;
  @ApiProperty({ type: String, nullable: true }) title: string | null;
  @ApiProperty({ type: String, nullable: true }) description: string | null;
  @ApiProperty() mimeType: string;
  @ApiProperty() sizeBytes: number;
  @ApiProperty({ description: 'Short-lived link to the file' }) url: string;
  @ApiProperty({
    type: [DocumentBookingDto],
    description: 'Bookings it is shared with (a doctor sees only their own)',
  })
  attachedTo: DocumentBookingDto[];
  @ApiProperty({ type: DocumentUploaderDto }) uploadedBy: DocumentUploaderDto;
  @ApiProperty() createdAt: Date;
  @ApiPropertyOptional({
    description:
      'True when the same file was already in the bag: it was reused',
  })
  duplicate?: boolean;
}

export class DocumentPageDto {
  @ApiProperty({ type: [DocumentDto] }) items: DocumentDto[];
  @ApiProperty({ type: Number, nullable: true }) nextCursor: number | null;
}

export class BagQueryDto {
  @ApiPropertyOptional({ description: 'nextCursor of the previous page' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  cursor?: string;

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;
}

export class BagPrescriptionDto {
  @ApiProperty() id: number;
  @ApiProperty() sequence: number;
  @ApiProperty() appointmentId: number;
  @ApiProperty() appointmentDate: string;
  @ApiProperty() doctorId: number;
  @ApiProperty() doctorName: string;
  @ApiProperty({ type: String, nullable: true }) doctorNameBN: string | null;
  @ApiProperty({ type: String, nullable: true }) doctorPicUrl: string | null;
  @ApiProperty({ type: Date, nullable: true }) completedAt: Date | null;
}

/** One thing in the bag: a document, or a prescription a doctor wrote. */
export class BagItemDto {
  @ApiProperty({ enum: ['DOCUMENT', 'PRESCRIPTION'] })
  source: 'DOCUMENT' | 'PRESCRIPTION';
  @ApiProperty() at: Date;
  @ApiPropertyOptional({ type: DocumentDto }) document?: DocumentDto;
  @ApiPropertyOptional({ type: BagPrescriptionDto })
  prescription?: BagPrescriptionDto;
}

export class BagPageDto {
  @ApiProperty({ type: [BagItemDto] }) items: BagItemDto[];
  @ApiProperty({ type: String, nullable: true }) nextCursor: string | null;
}
