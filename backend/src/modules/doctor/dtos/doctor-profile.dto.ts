import { ApiProperty, PickType } from '@nestjs/swagger';
import { DoctorStatus } from '../../../database/enums';
import { RefDto } from '../../shared/dto/ref.dto';
import { UpdateDoctorDto } from './admin-doctor.dto';

/**
 * What doctors may change about themselves. Name, BMDC registration,
 * specialities, degrees and status are what an administrator verified.
 */
export const SELF_FIELDS = [
  'nameBN',
  'biography',
  'biographyBN',
  'workingAt',
  'workingAtBN',
  'experience',
  'consultationDurationMinutes',
  'fee',
  'followupFee',
  'presentDivisionId',
  'presentDistrictId',
  'presentAreaId',
  'presentSubAreaId',
  'presentAddress',
  'permanentDivisionId',
  'permanentDistrictId',
  'permanentAreaId',
  'permanentSubAreaId',
  'permanentAddress',
] as const;

export class UpdateProfileDto extends PickType(UpdateDoctorDto, SELF_FIELDS) {}

export class DoctorProfileDto {
  @ApiProperty() id: number;
  /** What a patient types in the app to ask to join you. */
  @ApiProperty({ nullable: true, type: String }) accessKey: string | null;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true, type: String }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ nullable: true, type: String }) email: string | null;
  @ApiProperty({ enum: DoctorStatus }) status: DoctorStatus;
  @ApiProperty({ nullable: true, type: String }) bmdcCode: string | null;
  @ApiProperty({ nullable: true, type: String }) profilePicUrl: string | null;
  @ApiProperty({ type: [RefDto] }) specialities: RefDto[];
  @ApiProperty({ type: [RefDto] }) degrees: RefDto[];
  @ApiProperty({ nullable: true, type: String }) signatureUrl: string | null;
  @ApiProperty({ nullable: true, type: String }) biography: string | null;
  @ApiProperty({ nullable: true, type: String }) biographyBN: string | null;
  @ApiProperty({ nullable: true, type: String }) workingAt: string | null;
  @ApiProperty({ nullable: true, type: String }) workingAtBN: string | null;
  @ApiProperty({ nullable: true, type: Number }) experience: number | null;
  @ApiProperty() consultationDurationMinutes: number;
  @ApiProperty() fee: number;
  @ApiProperty() followupFee: number;
  @ApiProperty({ nullable: true, type: Number })
  presentDivisionId: number | null;
  @ApiProperty({ nullable: true, type: Number })
  presentDistrictId: number | null;
  @ApiProperty({ nullable: true, type: Number }) presentAreaId: number | null;
  @ApiProperty({ nullable: true, type: Number })
  presentSubAreaId: number | null;
  @ApiProperty({ nullable: true, type: String }) presentAddress: string | null;
  @ApiProperty({ nullable: true, type: Number })
  permanentDivisionId: number | null;
  @ApiProperty({ nullable: true, type: Number })
  permanentDistrictId: number | null;
  @ApiProperty({ nullable: true, type: Number })
  permanentAreaId: number | null;
  @ApiProperty({ nullable: true, type: Number })
  permanentSubAreaId: number | null;
  @ApiProperty({ nullable: true, type: String })
  permanentAddress: string | null;
}
