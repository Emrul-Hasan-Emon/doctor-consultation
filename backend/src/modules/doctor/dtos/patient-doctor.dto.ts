import { ApiProperty } from '@nestjs/swagger';
import { RefDto } from '../../shared/dto/ref.dto';

export class PatientDoctorDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  @ApiProperty({ type: [RefDto] }) specialities: RefDto[];
  @ApiProperty({ type: [RefDto] }) degrees: RefDto[];
  @ApiProperty({ type: String, nullable: true }) workingAt: string | null;
  @ApiProperty({ type: String, nullable: true }) workingAtBN: string | null;
  @ApiProperty({ type: Number, nullable: true }) experience: number | null;
  @ApiProperty({ type: String, nullable: true }) biography: string | null;
  @ApiProperty({ type: String, nullable: true }) biographyBN: string | null;
}
