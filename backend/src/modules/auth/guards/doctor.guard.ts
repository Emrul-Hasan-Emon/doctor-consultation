import { Injectable } from '@nestjs/common';
import { UserType } from '../../../database/enums';
import { RoleAuthGuard } from './role-auth.guard';

/** Routes only a doctor may call. */
@Injectable()
export class DoctorGuard extends RoleAuthGuard {
  protected readonly allowed = [UserType.DOCTOR];
}
