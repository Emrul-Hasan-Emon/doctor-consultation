import { Injectable } from '@nestjs/common';
import { UserType } from '../../../database/enums';
import { RoleAuthGuard } from './role-auth.guard';

/** Routes only doctor staff may call. */
@Injectable()
export class DoctorStaffGuard extends RoleAuthGuard {
  protected readonly allowed = [UserType.DOCTOR_STAFF];
}
