import { Injectable } from '@nestjs/common';
import { UserType } from '../../../database/enums';
import { RoleAuthGuard } from './role-auth.guard';

/** Routes shared by a doctor and their staff (the doctor portal and app). */
@Injectable()
export class DoctorPortalGuard extends RoleAuthGuard {
  protected readonly allowed = [UserType.DOCTOR, UserType.DOCTOR_STAFF];
}
