import { ApiProperty, OmitType } from '@nestjs/swagger';
import { PageMeta } from '../../shared/dto/paginated';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { RefDto } from '../../shared/dto/ref.dto';
import { CreatePatientDto } from './admin-patient.dto';

/** A doctor adds a patient to their own list, so no `doctorIds`. */
export class DoctorCreatePatientDto extends OmitType(CreatePatientDto, [
  'doctorIds',
] as const) {}

export class DoctorPatientListQueryDto extends PaginationQueryDto {}

/** What a doctor sees of a patient: never the patient's other doctors. */
export class DoctorPatientDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) nameBN: string | null;
  @ApiProperty() mobile: string;
  @ApiProperty({ type: RefDto, nullable: true }) division: RefDto | null;
  @ApiProperty({ type: RefDto, nullable: true }) district: RefDto | null;
  @ApiProperty({ type: String, nullable: true }) address: string | null;
  @ApiProperty({ type: String, nullable: true }) addressBN: string | null;
  @ApiProperty({ type: String, nullable: true }) profilePicUrl: string | null;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ description: 'When the patient joined this doctor' })
  linkedAt: Date;
}

export class DoctorPatientPageDto {
  @ApiProperty({ type: [DoctorPatientDto] }) items: DoctorPatientDto[];
  @ApiProperty({ type: PageMeta }) meta: PageMeta;
}
