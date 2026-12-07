import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IsNull, MoreThan } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { OtpPurpose, UserType } from '../../../database/enums';
import { SmsService } from '../../shared/sms/sms.service';
import { normalizeMobile } from '../../shared/utils/mobile';
import { AuthResponseDto, AuthUserDto } from '../dtos/auth-response.dto';
import { OtpSentDto } from '../dtos/patient-auth.dto';
import type { AuthActor } from '../types/auth-actor';
import { AuthCoreService } from './auth-core.service';

const MAX_ATTEMPTS = 5;
const RESEND_AFTER_SECONDS = 60;

/** Patients sign in with a code sent to their mobile, never a password. */
@Injectable()
export class PatientAuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly core: AuthCoreService,
    private readonly config: ConfigService,
    private readonly sms: SmsService,
  ) {}

  private get ttlSeconds(): number {
    return Number(this.config.get('OTP_TTL_SECONDS') ?? 300);
  }

  private hash(mobile: string, code: string): string {
    const secret = this.config.getOrThrow<string>('JWT_SECRET');
    return createHmac('sha256', secret)
      .update(`${mobile}:${code}`)
      .digest('hex');
  }

  /**
   * Always answers the same way, so nobody can find out which numbers are
   * registered. Only a registered, active patient is sent a code.
   */
  async requestCode(mobileInput: string): Promise<OtpSentDto> {
    const mobile = normalizeMobile(mobileInput);
    const answer: OtpSentDto = {
      sent: true,
      expiresInSeconds: this.ttlSeconds,
    };
    const account = await this.db.userAccountRepository.findOne({
      where: { type: UserType.PATIENT, mobile },
    });
    if (!account || !account.isActive) return answer;

    const recent = await this.db.otpChallengeRepository.findOne({
      where: {
        mobile,
        purpose: OtpPurpose.PATIENT_LOGIN,
        createdAt: MoreThan(new Date(Date.now() - RESEND_AFTER_SECONDS * 1000)),
      },
    });
    if (recent) {
      throw new HttpException(
        `Wait ${RESEND_AFTER_SECONDS} seconds before asking for another code`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    await this.db.otpChallengeRepository.save(
      this.db.otpChallengeRepository.create({
        mobile,
        purpose: OtpPurpose.PATIENT_LOGIN,
        codeHash: this.hash(mobile, code),
        expiresAt: new Date(Date.now() + this.ttlSeconds * 1000),
      }),
    );
    await this.sms.send(
      mobile,
      `Your sign in code is ${code}. It is valid for ${Math.round(this.ttlSeconds / 60)} minutes.`,
    );
    const echo =
      this.config.get('OTP_ECHO') === 'true' &&
      this.config.get('NODE_ENV') !== 'production';
    return echo ? { ...answer, devCode: code } : answer;
  }

  async verifyCode(
    mobileInput: string,
    code: string,
    device?: Record<string, unknown>,
  ): Promise<AuthResponseDto> {
    const mobile = normalizeMobile(mobileInput);
    const invalid = new UnauthorizedException('Invalid or expired code');
    const challenge = await this.db.otpChallengeRepository.findOne({
      where: {
        mobile,
        purpose: OtpPurpose.PATIENT_LOGIN,
        consumedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      order: { createdAt: 'DESC' },
    });
    if (!challenge || challenge.attempts >= MAX_ATTEMPTS) throw invalid;

    const expected = Buffer.from(challenge.codeHash);
    const given = Buffer.from(this.hash(mobile, code));
    const same =
      expected.length === given.length && timingSafeEqual(expected, given);
    if (!same) {
      await this.db.otpChallengeRepository.increment(
        { id: challenge.id },
        'attempts',
        1,
      );
      throw invalid;
    }
    // One use: of two parallel requests with the right code, one wins.
    const claim = await this.db.otpChallengeRepository.update(
      { id: challenge.id, consumedAt: IsNull() },
      { consumedAt: new Date() },
    );
    if (claim.affected !== 1) throw invalid;

    const account = await this.db.userAccountRepository.findOne({
      where: { type: UserType.PATIENT, mobile },
    });
    if (!account) throw invalid;
    return this.core.loginPatient(account, device);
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
