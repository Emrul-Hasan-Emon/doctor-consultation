import {
  Controller,
  Headers,
  HttpCode,
  Inject,
  Post,
  Req,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';
import { CALL_PROVIDER } from '../providers/call-provider';
import type { CallProvider } from '../providers/call-provider';
import { CallLogService } from '../services/call-log.service';

/**
 * Called by the media service, not by an app. The body is kept raw because
 * the signature covers its exact bytes (see main.ts).
 */
@ApiExcludeController()
@SkipThrottle()
@Controller('api/call/webhook')
export class CallWebhookController {
  constructor(
    @Inject(CALL_PROVIDER) private readonly provider: CallProvider,
    private readonly log: CallLogService,
  ) {}

  @Post()
  @HttpCode(200)
  async receive(
    @Req() req: Request,
    @Headers('authorization') authorization?: string,
  ) {
    const event = this.provider.readEvent(req.body as Buffer, authorization);
    await this.log.onProviderEvent(event);
    return { ok: true };
  }
}
