import { Injectable } from '@nestjs/common';
import { UserType } from '../../../database/enums';
import { RoleAuthGuard } from './role-auth.guard';

/** Admin portal routes only. */
@Injectable()
export class AdminGuard extends RoleAuthGuard {
  protected readonly allowed = [UserType.ADMIN];
}
