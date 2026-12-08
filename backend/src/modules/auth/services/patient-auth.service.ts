import { Injectable, UnauthorizedException } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { Patient } from '../../../database/entities';
import { OtpPurpose, UserType } from '../../../database/enums';
import { OtpService } from '../../shared/otp/otp.service';
import { normalizeMobile } from '../../shared/utils/mobile';
import { AuthResponseDto, AuthUserDto } from '../dtos/auth-response.dto';
import { OtpSentDto } from '../dtos/patient-auth.dto';
import type { AuthActor } from '../types/auth-actor';
import { AccountService } from './account.service';
import { AuthCoreService } from './auth-core.service';

/**
 * Patients sign in with a code sent to their mobile, never a password. A
 * number nobody has used yet is registered the moment its code is right.
 */
@Injectable()
export class PatientAuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly core: AuthCoreService,
    private readonly accounts: AccountService,
    private readonly otp: OtpService,
  ) {}

  /** Sends a code to any valid number: new patients are registered on verify. */
  async requestCode(mobileInput: string): Promise<OtpSentDto> {
    const mobile = normalizeMobile(mobileInput);
    const issued = await this.otp.issue(mobile, OtpPurpose.PATIENT_LOGIN);
    return { sent: true, ...issued };
  }

  async verifyCode(
    mobileInput: string,
    code: string,
    device?: Record<string, unknown>,
  ): Promise<AuthResponseDto> {
    const mobile = normalizeMobile(mobileInput);
    await this.otp.verify(mobile, OtpPurpose.PATIENT_LOGIN, code);
    const account =
      (await this.find(mobile)) ?? (await this.register(mobile));
    return this.core.loginPatient(account, device);
  }

  private find(mobile: string) {
    return this.db.userAccountRepository.findOne({
      where: { type: UserType.PATIENT, mobile },
    });
  }

  /** A first sign in: the account and an empty profile named by the number. */
  private async register(mobile: string) {
    try {
      await this.db.transaction(async (manager) => {
        const account = await this.accounts.create(manager, {
          type: UserType.PATIENT,
          mobile,
        });
        await manager
          .getRepository(Patient)
          .save(
            manager
              .getRepository(Patient)
              .create({ accountId: account.id, name: mobile }),
          );
      });
    } catch (error) {
      // Two first sign ins at once: the other one registered it.
      if (!(await this.find(mobile))) throw error;
    }
    const account = await this.find(mobile);
    if (!account) throw new UnauthorizedException('Could not sign in');
    return account;
  }

  selectDoctor(
    actor: AuthActor,
    refreshToken: string,
    doctorId: number,
  ): Promise<AuthResponseDto> {
    return this.core.selectDoctor(actor, refreshToken, doctorId);
  }

  refresh(refreshToken: string): Promise<AuthResponseDto> {
    return this.core.refresh(UserType.PATIENT, refreshToken);
  }

  logout(refreshToken: string): Promise<void> {
    return this.core.logout(refreshToken);
  }

  me(actor: AuthActor): Promise<AuthUserDto> {
    return this.core.currentUser(actor);
  }
}
