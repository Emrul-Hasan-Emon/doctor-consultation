import { ApiProperty, OmitType } from '@nestjs/swagger';
import { ChamberType } from '../../../database/enums';
import { RefDto } from '../../shared/dto/ref.dto';
import { CreateChamberDto } from './create-chamber.dto';

/** The doctor is the one in the token, so there is no `doctorId`. */
export class DoctorCreateChamberDto extends OmitType(CreateChamberDto, [
  'doctorId',
] as const) {}

export class DoctorChamberOptionDto {
  @ApiProperty() id: number;
  @ApiProperty({ nullable: true, type: String }) name: string | null;
  @ApiProperty({ nullable: true, type: String }) nameBN: string | null;
  @ApiProperty({ enum: ChamberType }) chamberType: ChamberType;
  @ApiProperty({ nullable: true, type: RefDto }) hospital: RefDto | null;
  @ApiProperty() fee: number;
  @ApiProperty() advanceBookingDays: number;
}
