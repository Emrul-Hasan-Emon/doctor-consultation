import { OmitType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { CreateDoctorStaffDto } from './admin-doctor-staff.dto';

/** The doctor is the one in the token, so there is no `doctorId`. */
export class DoctorCreateStaffDto extends OmitType(CreateDoctorStaffDto, [
  'doctorId',
] as const) {}

export class DoctorStaffQueryDto extends PaginationQueryDto {}
