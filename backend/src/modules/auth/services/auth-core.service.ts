import { createHash, randomBytes } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { IsNull, MoreThan } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { UserAccount } from '../../../database/entities';
import { AdminRole, UserType } from '../../../database/enums';
import { AuditService } from '../../shared/audit/audit.service';
import { canSignIn } from '../../doctor/utils/doctor-status';
import type { AuthActor, JwtPayload } from '../types/auth-actor';
import { tryNormalizeMobile } from '../../shared/utils/mobile';
import { hashPassword, verifyPassword } from '../../shared/utils/password';
import { AuthResponseDto, AuthUserDto } from '../dtos/auth-response.dto';

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;

interface Profile {
  profileId: number;
  name: string;
  doctorId: number | null;
  role?: AdminRole;
}

/** Login, token issue, refresh rotation and logout, shared by every actor type. */
@Injectable()
export class AuthCoreService {
  private dummyHash: Promise<string> | null = null;

  constructor(
    private readonly db: DatabaseService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  async login(
    type: UserType,
    identifier: string,
    password: string,
    device?: Record<string, unknown>,
  ): Promise<AuthResponseDto> {
    const account = await this.findAccount(type, identifier);
    if (!account) {
      // Spend the same time as a real check so timing does not reveal accounts.
      await verifyPassword(password, await this.getDummyHash());
      throw new UnauthorizedException('Invalid credentials');
    }
    if (account.lockedUntil && account.lockedUntil > new Date()) {
      throw new UnauthorizedException(
        'Too many failed attempts. Try again later.',
      );
    }
    const ok =
      !!account.passwordHash &&
      (await verifyPassword(password, account.passwordHash));
    if (!ok) {
      const locked = await this.recordFailure(account);
      await this.record(account, 'auth.login_failed', device);
      if (locked) await this.record(account, 'auth.locked', device);
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!account.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }
    await this.db.userAccountRepository.update(account.id, {
      failedLoginCount: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    });
    const profile = await this.resolveProfile(account);
    const issued = await this.issue(account, profile, null, device);
    await this.record(account, 'auth.login', device);
    return issued;
  }

  /**
   * Signs a patient in after their one-time code was checked. A patient with
   * exactly one doctor starts with that doctor; otherwise they pick one next.
   */
  async loginPatient(
    account: UserAccount,
    device?: Record<string, unknown>,
  ): Promise<AuthResponseDto> {
    if (!account.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }
    await this.db.userAccountRepository.update(account.id, {
      failedLoginCount: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    });
    const profile = await this.resolveProfile(account);
    const links = await this.db.doctorPatientRepository.find({
      where: { patientId: profile.profileId, isActive: true },
    });
    const only = links.length === 1 ? links[0].doctorId : null;
    const issued = await this.issue(account, profile, only, device);
    await this.record(account, 'auth.login', device);
    return issued;
  }

  /** Switches the doctor a patient acts with. Rotates the refresh token. */
  async selectDoctor(
    actor: AuthActor,
    refreshToken: string,
    doctorId: number,
  ): Promise<AuthResponseDto> {
    const link = await this.db.doctorPatientRepository.findOne({
      where: { patientId: actor.profileId, doctorId, isActive: true },
    });
    if (!link) throw new NotFoundException('Doctor not found');
    const row = await this.db.authTokenRepository.findOne({
      where: {
        tokenHash: this.hashToken(refreshToken),
        accountId: actor.accountId,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      relations: { account: true },
    });
    if (!row) throw new UnauthorizedException('Invalid refresh token');
    const claim = await this.db.authTokenRepository.update(
      { id: row.id, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    if (claim.affected !== 1) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const profile = await this.resolveProfile(row.account);
    return this.issue(
      row.account,
      profile,
      doctorId,
      row.deviceDetails ?? undefined,
    );
  }

  async refresh(
    type: UserType,
    refreshToken: string,
  ): Promise<AuthResponseDto> {
    const row = await this.db.authTokenRepository.findOne({
      where: {
        tokenHash: this.hashToken(refreshToken),
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      relations: { account: true },
    });
    if (
      !row ||
      row.account.type !== type ||
      !row.account.isActive ||
      row.account.deletedAt
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    // Rotation: a refresh token works once. The revokedAt condition makes the
    // claim atomic, so of two parallel requests only one gets new tokens.
    const claim = await this.db.authTokenRepository.update(
      { id: row.id, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    if (claim.affected !== 1) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const profile = await this.resolveProfile(row.account);
    return this.issue(
      row.account,
      profile,
      row.selectedDoctorId,
      row.deviceDetails ?? undefined,
    );
  }

  async logout(refreshToken: string): Promise<void> {
    const tokenHash = this.hashToken(refreshToken);
    const row = await this.db.authTokenRepository.findOne({
      where: { tokenHash, revokedAt: IsNull() },
      relations: { account: true },
    });
    await this.db.authTokenRepository.update(
      { tokenHash, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    if (row) {
      await this.record(
        row.account,
        'auth.logout',
        row.deviceDetails ?? undefined,
      );
    }
  }

  /** Ends every session of an account (password reset, deactivation). */
  async revokeAllSessions(accountId: number): Promise<void> {
    await this.db.manager.query(
      'UPDATE "user_account" SET "tokenVersion" = "tokenVersion" + 1 WHERE "id" = $1',
      [accountId],
    );
    await this.db.authTokenRepository.update(
      { accountId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  /**
   * The signed in person changes their own password. Every session ends, this
   * one too, so the caller signs in again with the new password.
   */
  async changePassword(
    actor: AuthActor,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const account = await this.db.userAccountRepository
      .createQueryBuilder('a')
      .addSelect('a.passwordHash')
      .where('a.id = :id', { id: actor.accountId })
      .getOne();
    if (!account?.passwordHash) throw new NotFoundException();
    if (!(await verifyPassword(currentPassword, account.passwordHash))) {
      throw new BadRequestException('The current password is not correct');
    }
    if (currentPassword === newPassword) {
      throw new BadRequestException(
        'The new password must differ from the current one',
      );
    }
    await this.db.userAccountRepository.update(account.id, {
      passwordHash: await hashPassword(newPassword),
      failedLoginCount: 0,
      lockedUntil: null,
    });
    await this.revokeAllSessions(account.id);
    await this.audit.log(actor, {
      action: 'auth.password_changed',
      entityType: 'Account',
      entityId: account.id,
    });
  }

  /** The signed in user, read fresh from the database. */
  async currentUser(actor: AuthActor): Promise<AuthUserDto> {
    const account = await this.db.userAccountRepository.findOne({
      where: { id: actor.accountId },
    });
    if (!account) throw new NotFoundException();
    const profile = await this.resolveProfile(account);
    return {
      accountId: account.id,
      type: account.type,
      profileId: profile.profileId,
      name: profile.name,
      mobile: account.mobile,
      email: account.email,
      // A patient acts with the doctor chosen at sign in, which the token holds.
      doctorId:
        account.type === UserType.PATIENT ? actor.doctorId : profile.doctorId,
      ...(profile.role && { role: profile.role }),
    };
  }

  async resolveProfile(account: UserAccount): Promise<Profile> {
    switch (account.type) {
      case UserType.ADMIN: {
        const p = await this.db.adminUserRepository.findOne({
          where: { accountId: account.id },
        });
        if (!p) break;
        return {
          profileId: p.id,
          name: [p.firstName, p.lastName].filter(Boolean).join(' '),
          doctorId: null,
          role: p.role,
        };
      }
      case UserType.DOCTOR: {
        const p = await this.db.doctorRepository.findOne({
          where: { accountId: account.id },
        });
        if (!p || !canSignIn(p)) break;
        return { profileId: p.id, name: p.name, doctorId: p.id };
      }
      case UserType.DOCTOR_STAFF: {
        const p = await this.db.doctorStaffRepository.findOne({
          where: { accountId: account.id },
          relations: { doctor: true },
        });
        if (!p || !p.isActive || !canSignIn(p.doctor)) break;
        return { profileId: p.id, name: p.name, doctorId: p.doctorId };
      }
      case UserType.PATIENT: {
        const p = await this.db.patientRepository.findOne({
          where: { accountId: account.id },
        });
        if (!p || !p.isActive) break;
        return { profileId: p.id, name: p.name, doctorId: null };
      }
    }
    throw new UnauthorizedException('Profile is not available');
  }

  private async issue(
    account: UserAccount,
    profile: Profile,
    selectedDoctorId: number | null,
    device?: Record<string, unknown>,
  ): Promise<AuthResponseDto> {
    const doctorId = selectedDoctorId ?? profile.doctorId;
    const payload: JwtPayload = {
      sub: account.id,
      type: account.type,
      pid: profile.profileId,
      did: doctorId,
      nm: profile.name,
      tv: account.tokenVersion,
    };
    const accessToken = await this.jwt.signAsync(payload);
    const refreshToken = randomBytes(48).toString('base64url');
    // A patient stays signed in for two weeks by default; staff for a month.
    const ttlDays =
      account.type === UserType.PATIENT
        ? Number(this.config.get('PATIENT_REFRESH_TTL_DAYS') ?? 14)
        : Number(this.config.get('JWT_REFRESH_TTL_DAYS') ?? 30);
    await this.db.authTokenRepository.save(
      this.db.authTokenRepository.create({
        accountId: account.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + ttlDays * 86_400_000),
        selectedDoctorId,
        deviceDetails: device ?? null,
      }),
    );
    return {
      accessToken,
      refreshToken,
      expiresIn: Number(this.config.get('JWT_ACCESS_TTL_SECONDS') ?? 900),
      user: {
        accountId: account.id,
        type: account.type,
        profileId: profile.profileId,
        name: profile.name,
        mobile: account.mobile,
        email: account.email,
        doctorId,
        ...(profile.role && { role: profile.role }),
      },
    };
  }

  private async findAccount(type: UserType, identifier: string) {
    const trimmed = identifier.trim();
    const mobile = tryNormalizeMobile(trimmed);
    const qb = this.db.userAccountRepository
      .createQueryBuilder('a')
      .addSelect('a.passwordHash')
      .where('a.type = :type', { type });
    if (mobile) qb.andWhere('a.mobile = :mobile', { mobile });
    else qb.andWhere('a.email = :email', { email: trimmed.toLowerCase() });
    return qb.getOne();
  }

  /**
   * Notes a sign in event in the activity log. A problem here never stops the
   * sign in or out itself.
   */
  private async record(
    account: UserAccount,
    action: string,
    device?: Record<string, unknown>,
  ): Promise<void> {
    try {
      const profile = await this.resolveProfile(account);
      const ip = typeof device?.ip === 'string' ? device.ip : null;
      await this.audit.log(
        {
          accountId: account.id,
          type: account.type,
          profileId: profile.profileId,
          doctorId: profile.doctorId,
          name: profile.name,
        },
        {
          action,
          entityType: 'Account',
          entityId: account.id,
          changes: { userAgent: device?.userAgent ?? null },
          onBehalfOfDoctorId: null,
          ip,
        },
      );
    } catch {
      // The profile may be unavailable (for example a blocked doctor).
    }
  }

  private async recordFailure(account: UserAccount): Promise<boolean> {
    const failures = account.failedLoginCount + 1;
    const lock = failures >= MAX_FAILED_LOGINS;
    await this.db.userAccountRepository.update(account.id, {
      failedLoginCount: lock ? 0 : failures,
      lockedUntil: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
    });
    return lock;
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private getDummyHash() {
    this.dummyHash ??= hashPassword('not-a-real-password');
    return this.dummyHash;
  }
}
