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
import { OtpPurpose } from '../../../database/enums';
import { SmsService } from '../sms/sms.service';

const MAX_ATTEMPTS = 5;
const RESEND_AFTER_SECONDS = 60;

export interface OtpIssued {
  expiresInSeconds: number;
  /** The code itself, only when OTP_ECHO is on outside production. */
  devCode?: string;
}

/**
 * One-time codes for every feature that needs one (sign in, password reset).
 * Only a hash is stored; a code works once; five wrong tries spoil it.
 *
 * Environment:
 *  - OTP_SEND_ENABLED (default true): false sends no SMS, the code is only
 *    logged. For development.
 *  - OTP_BYPASS (default false): true accepts any six digits as correct. It is
 *    ignored when NODE_ENV is production, so it can never open a live system.
 *  - OTP_ECHO: also returns the code in the API answer (not in production).
 *  - OTP_TTL_SECONDS (default 300).
 */
@Injectable()
export class OtpService {
  constructor(
    private readonly db: DatabaseService,
    private readonly config: ConfigService,
    private readonly sms: SmsService,
  ) {}

  private get production(): boolean {
    return this.config.get('NODE_ENV') === 'production';
  }

  /** True when any code is accepted. Never in production. */
  get bypassed(): boolean {
    return !this.production && this.config.get('OTP_BYPASS') === 'true';
  }

  private get sendsSms(): boolean {
    return this.config.get('OTP_SEND_ENABLED') !== 'false';
  }

  get ttlSeconds(): number {
    return Number(this.config.get('OTP_TTL_SECONDS') ?? 300);
  }

  private hash(mobile: string, code: string): string {
    const secret = this.config.getOrThrow<string>('JWT_SECRET');
    return createHmac('sha256', secret)
      .update(`${mobile}:${code}`)
      .digest('hex');
  }

  /** Makes a code for the mobile and sends it (or logs it, see above). */
  async issue(mobile: string, purpose: OtpPurpose): Promise<OtpIssued> {
    const answer: OtpIssued = { expiresInSeconds: this.ttlSeconds };
    if (this.bypassed) return answer;

    const recent = await this.db.otpChallengeRepository.findOne({
      where: {
        mobile,
        purpose,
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
        purpose,
        codeHash: this.hash(mobile, code),
        expiresAt: new Date(Date.now() + this.ttlSeconds * 1000),
      }),
    );
    const text = `Your code is ${code}. It is valid for ${Math.round(this.ttlSeconds / 60)} minutes.`;
    if (this.sendsSms) await this.sms.send(mobile, text);
    else this.sms.log(mobile, text);
    const echo = this.config.get('OTP_ECHO') === 'true' && !this.production;
    return echo ? { ...answer, devCode: code } : answer;
  }

  /** Throws 401 unless the code is right. A right code is used up. */
  async verify(
    mobile: string,
    purpose: OtpPurpose,
    code: string,
  ): Promise<void> {
    if (this.bypassed) return;
    const invalid = new UnauthorizedException('Invalid or expired code');
    const challenge = await this.db.otpChallengeRepository.findOne({
      where: {
        mobile,
        purpose,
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
  }
}
