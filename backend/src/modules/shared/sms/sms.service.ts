import { Injectable, Logger } from '@nestjs/common';

/**
 * Sends text messages. No SMS provider is chosen yet (phase 2.6 and 5.8), so
 * this only writes to the log. A real provider replaces `send` and nothing
 * else changes.
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  send(mobile: string, text: string): Promise<void> {
    this.logger.log(`SMS to ${mobile}: ${text}`);
    return Promise.resolve();
  }

  /** Writes what would have been sent, without sending it. */
  log(mobile: string, text: string): void {
    this.logger.log(`SMS not sent (switched off) to ${mobile}: ${text}`);
  }
}
