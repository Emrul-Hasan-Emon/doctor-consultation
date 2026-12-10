import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LessThan } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { ActorType, PaymentStatus } from '../../../database/enums';
import { AppointmentBookingService } from './appointment-booking.service';

const DEFAULT_SWEEP_SECONDS = 30;

/**
 * Cancels the advance bookings that were not paid in time, so their slots go
 * back to the patients waiting for them.
 */
@Injectable()
export class AppointmentHoldService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(AppointmentHoldService.name);
  private timer?: NodeJS.Timeout;
  private running = false;
  private readonly everySeconds: number;

  constructor(
    private readonly db: DatabaseService,
    private readonly booking: AppointmentBookingService,
    config: ConfigService,
  ) {
    const configured = Number(config.get('PAYMENT_HOLD_SWEEP_SECONDS'));
    this.everySeconds = configured > 0 ? configured : DEFAULT_SWEEP_SECONDS;
  }

  onApplicationBootstrap() {
    this.timer = setInterval(() => void this.sweep(), this.everySeconds * 1000);
    this.timer.unref();
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  /** Returns how many bookings it cancelled. */
  async sweep(now = new Date()): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    let cancelled = 0;
    try {
      const expired = await this.db.paymentRepository.find({
        select: { id: true, appointmentId: true, patientId: true },
        where: {
          status: PaymentStatus.DUE,
          holdExpiresAt: LessThan(now),
        },
        take: 100,
      });
      for (const p of expired) {
        try {
          await this.booking.cancel(
            { type: ActorType.PATIENT, id: p.patientId },
            p.appointmentId,
            'Payment was not completed in time',
            { paymentExpired: true },
          );
          cancelled++;
        } catch (error) {
          // Already started or cancelled by someone else: nothing to hold any more.
          this.logger.warn(
            `Could not release appointment ${p.appointmentId}: ${String(error)}`,
          );
          await this.db.paymentRepository.update(p.id, {
            holdExpiresAt: null,
          });
        }
      }
    } finally {
      this.running = false;
    }
    return cancelled;
  }
}
