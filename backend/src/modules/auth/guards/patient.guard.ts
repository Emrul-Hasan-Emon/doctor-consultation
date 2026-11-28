import { Injectable } from '@nestjs/common';
import { UserType } from '../../../database/enums';
import { RoleAuthGuard } from './role-auth.guard';

/** Patient app routes only. */
@Injectable()
export class PatientGuard extends RoleAuthGuard {
  protected readonly allowed = [UserType.PATIENT];
}
