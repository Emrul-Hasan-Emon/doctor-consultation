import {
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { DatabaseService } from '../../../database/database.service';
import { AdminRole, UserType } from '../../../database/enums';
import type { AuthActor } from '../types/auth-actor';
import { RoleAuthGuard } from './role-auth.guard';

/**
 * Admin routes that only a super admin may use: managing admin accounts.
 * The role is read from the database on every call, so demoting an admin
 * takes effect at once, not when their token expires.
 */
@Injectable()
export class SuperAdminGuard extends RoleAuthGuard {
  protected readonly allowed = [UserType.ADMIN];

  constructor(
    jwt: JwtService,
    private readonly database: DatabaseService,
  ) {
    super(jwt, database);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    await super.canActivate(context);
    const { actor } = context
      .switchToHttp()
      .getRequest<Request & { actor: AuthActor }>();
    const admin = await this.database.adminUserRepository.findOne({
      where: { id: actor.profileId },
      select: { id: true, role: true },
    });
    if (admin?.role !== AdminRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a super admin can do this');
    }
    return true;
  }
}
