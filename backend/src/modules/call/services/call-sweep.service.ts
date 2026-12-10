import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { CallService } from './call.service';

const EVERY_SECONDS = 30;

/**
 * Turns calls nobody answered into missed ones on its own. Without it a call
 * stays ringing in the database until somebody looks at that visit.
 */
@Injectable()
export class CallSweepService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(CallSweepService.name);
  private timer?: NodeJS.Timeout;
  private running = false;

  constructor(private readonly calls: CallService) {}

  onApplicationBootstrap() {
    this.timer = setInterval(() => void this.sweep(), EVERY_SECONDS * 1000);
    this.timer.unref();
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  async sweep(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      await this.calls.expireStale({});
    } catch (error) {
      this.logger.warn(`Call sweep failed: ${String(error)}`);
    } finally {
      this.running = false;
    }
  }
}
