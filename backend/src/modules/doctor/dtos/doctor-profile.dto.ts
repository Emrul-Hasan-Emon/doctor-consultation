import { ApiProperty } from '@nestjs/swagger';
import { DoctorStatus } from '../../../database/enums';
import { RefDto } from '../../shared/dto/ref.dto';

export class DoctorProfileDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true, type: String }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ nullable: true, type: String }) email: string | null;
  @ApiProperty({ enum: DoctorStatus }) status: DoctorStatus;
  @ApiProperty({ nullable: true, type: String }) bmdcCode: string | null;
  @ApiProperty({ nullable: true, type: String }) profilePicUrl: string | null;
  @ApiProperty({ type: [RefDto] }) specialities: RefDto[];
  @ApiProperty({ type: [RefDto] }) degrees: RefDto[];
}
