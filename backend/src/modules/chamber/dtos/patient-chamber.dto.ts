import { ApiProperty } from '@nestjs/swagger';
import { ChamberType } from '../../../database/enums';
import { RefDto } from '../../shared/dto/ref.dto';

export class PatientChamberDto {
  @ApiProperty() id: number;
  @ApiProperty({ type: String, nullable: true }) name: string | null;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty({ enum: ChamberType }) chamberType: ChamberType;
  @ApiProperty({ type: RefDto, nullable: true }) hospital: RefDto | null;
  @ApiProperty({ type: String, nullable: true }) address: string | null;
  @ApiProperty({ description: 'Standard consultation fee' }) fee: number;
  @ApiProperty() advanceBookingDays: number;
}
