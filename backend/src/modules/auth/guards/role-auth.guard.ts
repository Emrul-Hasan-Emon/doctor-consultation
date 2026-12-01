import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { DatabaseService } from '../../../database/database.service';
import { UserType } from '../../../database/enums';
import { canSignIn } from '../../doctor/utils/doctor-status';
import { AuthActor, JwtPayload } from '../types/auth-actor';

/**
 * Shared token check for the per-role guards: verifies the bearer token,
 * checks the account is still valid (active, same tokenVersion), then checks
 * the account type against `allowed`. Subclasses only declare who is allowed.
 * A route with no guard is public, so every protected controller must apply one.
 */
@Injectable()
export abstract class RoleAuthGuard implements CanActivate {
  protected abstract readonly allowed: readonly UserType[];

  constructor(
    private readonly jwt: JwtService,
    private readonly db: DatabaseService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { actor?: AuthActor }>();
    const [scheme, token] = (request.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing bearer token');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    if (!this.allowed.includes(payload.type)) {
      throw new ForbiddenException('Not allowed for this account type');
    }

    // Revocation: a deactivated account or a bumped tokenVersion ends the session.
    const account = await this.db.userAccountRepository.findOne({
      where: { id: payload.sub },
      select: { id: true, type: true, isActive: true, tokenVersion: true },
    });
    if (
      !account ||
      !account.isActive ||
      account.type !== payload.type ||
      account.tokenVersion !== payload.tv
    ) {
      throw new UnauthorizedException('Session is no longer valid');
    }

    let doctorId = payload.did;
    if (payload.type === UserType.DOCTOR_STAFF) {
      // Their account stays active when their doctor is suspended, so look.
      const staff = await this.db.doctorStaffRepository.findOne({
        where: { id: payload.pid },
        relations: { doctor: true },
      });
      if (!staff?.isActive || !staff.doctor || !canSignIn(staff.doctor)) {
        throw new UnauthorizedException('Session is no longer valid');
      }
      doctorId = staff.doctorId;
    }

    request.actor = {
      accountId: payload.sub,
      type: payload.type,
      profileId: payload.pid,
      doctorId,
      name: payload.nm ?? null,
    };
    return true;
  }
}
