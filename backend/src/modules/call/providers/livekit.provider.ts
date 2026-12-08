import { createHash } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { CallKind } from '../../../database/enums';
import type { CallProvider, JoinGrant, ProviderEvent } from './call-provider';

const TOKEN_TTL_SECONDS = 2 * 60 * 60;

interface WebhookBody {
  event?: string;
  createdAt?: number | string;
  room?: { name?: string };
  participant?: { identity?: string };
}

/**
 * LiveKit, cloud or self hosted. Tokens and webhook checks are plain signed
 * JWTs, so no SDK is needed and nothing here calls the network.
 */
@Injectable()
export class LiveKitProvider implements CallProvider {
  private readonly jwt = new JwtService();
  private readonly url: string;
  private readonly key: string;
  private readonly secret: string;

  constructor(config: ConfigService) {
    this.url = config.get<string>('LIVEKIT_URL') ?? '';
    this.key = config.get<string>('LIVEKIT_API_KEY') ?? '';
    this.secret = config.get<string>('LIVEKIT_API_SECRET') ?? '';
  }

  get configured() {
    return !!(this.url && this.key && this.secret);
  }

  async join({
    room,
    identity,
    name,
    kind,
  }: {
    room: string;
    identity: string;
    name: string;
    kind: CallKind;
  }): Promise<JoinGrant> {
    const token = await this.jwt.signAsync(
      {
        name,
        video: {
          room,
          roomJoin: true,
          canSubscribe: true,
          canPublish: true,
          // An audio call carries no camera.
          canPublishSources:
            kind === CallKind.VIDEO ? ['microphone', 'camera'] : ['microphone'],
        },
      },
      {
        secret: this.secret,
        algorithm: 'HS256',
        issuer: this.key,
        subject: identity,
        expiresIn: TOKEN_TTL_SECONDS,
        notBefore: 0,
      },
    );
    return { url: this.url, token };
  }

  readEvent(rawBody: Buffer, authorization: string | undefined): ProviderEvent {
    if (!this.configured || !authorization || !Buffer.isBuffer(rawBody)) {
      throw new UnauthorizedException();
    }
    let claims: { sha256?: string };
    try {
      claims = this.jwt.verify<{ sha256?: string }>(authorization, {
        secret: this.secret,
        algorithms: ['HS256'],
        issuer: this.key,
      });
    } catch {
      throw new UnauthorizedException();
    }
    const digest = createHash('sha256').update(rawBody).digest('base64');
    if (claims.sha256 !== digest) throw new UnauthorizedException();

    let body: WebhookBody;
    try {
      body = JSON.parse(rawBody.toString('utf8')) as WebhookBody;
    } catch {
      throw new UnauthorizedException();
    }
    const name = body.event ?? 'unknown';
    const known: Record<string, ProviderEvent['type']> = {
      participant_joined: 'participant_joined',
      participant_left: 'participant_left',
      room_finished: 'room_finished',
    };
    const seconds = Number(body.createdAt);
    return {
      type: known[name] ?? 'other',
      room: body.room?.name ?? null,
      identity: body.participant?.identity ?? null,
      at:
        Number.isFinite(seconds) && seconds > 0
          ? new Date(seconds * 1000)
          : new Date(),
      name,
    };
  }
}
