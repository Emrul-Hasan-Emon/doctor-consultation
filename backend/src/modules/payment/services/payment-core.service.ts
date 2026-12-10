import { ConflictException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EntityManager } from 'typeorm';
import {
  Appointment,
  Chamber,
  Payment,
  PaymentStatusLog,
} from '../../../database/entities';
import {
  ActorType,
  ChamberPaymentMode,
  PaymentEvent,
  PaymentMethod,
  PaymentStatus,
} from '../../../database/enums';

export interface PaymentActor {
  type: ActorType;
  id: number;
}

/** One entry of a payment's history, and what it does to the payment. */
export interface PaymentStep {
  event: PaymentEvent;
  /** The new status. Left out, the entry only records what happened. */
  to?: PaymentStatus;
  actor?: PaymentActor | null;
  notes?: string | null;
  attachment?: { path: string; url: string } | null;
  payload?: Record<string, unknown> | null;
  response?: Record<string, unknown> | null;
  gatewayId?: number | null;
  gatewayReference?: string | null;
  /** Other columns of the payment to change in the same save. */
  patch?: Partial<Payment>;
}

const DEFAULT_HOLD_MINUTES = 15;

/**
 * The rules every change to a payment goes through, inside the caller's
 * transaction: the payment, the appointment's copy of its status and the
 * history entry are always written together.
 */
@Injectable()
export class PaymentCoreService {
  readonly holdMinutes: number;

  constructor(config: ConfigService) {
    const configured = Number(config.get('PAYMENT_HOLD_MINUTES'));
    this.holdMinutes = configured > 0 ? configured : DEFAULT_HOLD_MINUTES;
  }

  /**
   * The one payment of a new appointment. Staff bookings and patient bookings
   * at a chamber that takes cash start as cash and due. A patient booking at an
   * advance-only chamber waits for an online payment and holds its slot for a
   * while. A visit with no fee has nothing to collect.
   */
  async createFor(
    m: EntityManager,
    appointment: Appointment,
    chamber: Pick<Chamber, 'paymentMode'>,
    actor: PaymentActor,
    now = new Date(),
  ): Promise<Payment> {
    const free = appointment.fee <= 0;
    const advance =
      !free &&
      actor.type === ActorType.PATIENT &&
      chamber.paymentMode === ChamberPaymentMode.ADVANCE_ONLY;
    const repo = m.getRepository(Payment);
    const payment = await repo.save(
      repo.create({
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        chamberId: appointment.chamberId,
        amount: appointment.fee,
        status: free ? PaymentStatus.PAID : PaymentStatus.DUE,
        method: advance ? null : PaymentMethod.CASH,
        paidAt: free ? now : null,
        holdExpiresAt: advance
          ? new Date(now.getTime() + this.holdMinutes * 60_000)
          : null,
      }),
    );
    await this.log(m, payment, {
      event: PaymentEvent.CREATED,
      actor,
      notes: free
        ? 'No fee to collect'
        : advance
          ? 'Booked online: waiting for the advance payment'
          : 'Booked: to be paid at the chamber',
    });
    if (payment.status !== PaymentStatus.DUE) {
      await m
        .getRepository(Appointment)
        .update(appointment.id, { paymentStatus: payment.status });
      appointment.paymentStatus = payment.status;
    }
    return payment;
  }

  /** Writes a step: changes the payment when it has a new status, and logs it. */
  async apply(
    m: EntityManager,
    payment: Payment,
    step: PaymentStep,
  ): Promise<PaymentStatusLog> {
    const previous = payment.status;
    if (step.to) payment.status = step.to;
    if (step.patch) Object.assign(payment, step.patch);
    if (step.to || step.patch) {
      await m.getRepository(Payment).save(payment);
    }
    if (payment.status !== previous) {
      await m
        .getRepository(Appointment)
        .update(payment.appointmentId, { paymentStatus: payment.status });
    }
    return this.log(m, payment, step, previous);
  }

  /** The payment of an appointment, locked for this transaction. */
  async lock(m: EntityManager, appointmentId: number): Promise<Payment | null> {
    return m
      .getRepository(Payment)
      .createQueryBuilder('p')
      .setLock('pessimistic_write')
      .where('p.appointmentId = :appointmentId', { appointmentId })
      .getOne();
  }

  /** Cancelled: a paid appointment is owed a refund; an unpaid hold ends. */
  async onCancelled(
    m: EntityManager,
    appointment: Appointment,
    actor: PaymentActor,
    expired: boolean,
  ): Promise<void> {
    const payment = await this.lock(m, appointment.id);
    if (!payment) return;
    if (payment.status === PaymentStatus.PAID && payment.amount > 0) {
      await this.apply(m, payment, {
        event: PaymentEvent.REFUND_DUE,
        to: PaymentStatus.REFUND_DUE,
        actor,
        notes: 'The appointment was cancelled: the payment is to be refunded',
      });
    } else if (payment.holdExpiresAt) {
      await this.apply(m, payment, {
        event: expired ? PaymentEvent.EXPIRED : PaymentEvent.CREATED,
        actor: expired ? null : actor,
        notes: expired
          ? 'Not paid in time: the booking was cancelled'
          : 'The booking was cancelled before it was paid',
        patch: { holdExpiresAt: null },
      });
    }
  }

  /**
   * The fee changed with a move to another chamber. A payment still due follows
   * the fee. A visit that had no fee (paid by default) is due again when it now
   * has one. Real money already received cannot silently stop matching.
   */
  async syncFee(m: EntityManager, appointment: Appointment): Promise<void> {
    const payment = await this.lock(m, appointment.id);
    if (!payment || payment.amount === appointment.fee) return;
    if (payment.status === PaymentStatus.DUE) {
      payment.amount = appointment.fee;
      if (appointment.fee <= 0) {
        await this.apply(m, payment, {
          event: PaymentEvent.CREATED,
          to: PaymentStatus.PAID,
          notes: 'No fee to collect after the move',
          patch: { amount: 0, paidAt: new Date() },
        });
      } else {
        await m.getRepository(Payment).save(payment);
      }
      return;
    }
    if (payment.status === PaymentStatus.PAID && payment.amount === 0) {
      await this.apply(m, payment, {
        event: PaymentEvent.REVERTED_TO_DUE,
        to: PaymentStatus.DUE,
        notes: 'The fee changed with the move: it is to be paid now',
        patch: { amount: appointment.fee, paidAt: null },
      });
      return;
    }
    throw new ConflictException(
      'A paid appointment cannot move to a place with a different fee. Take the payment back first.',
    );
  }

  private log(
    m: EntityManager,
    payment: Payment,
    step: PaymentStep,
    previous: PaymentStatus | null = null,
  ): Promise<PaymentStatusLog> {
    const repo = m.getRepository(PaymentStatusLog);
    return repo.save(
      repo.create({
        paymentId: payment.id,
        event: step.event,
        previousStatus: previous,
        currentStatus: payment.status,
        actorType: step.actor?.type ?? null,
        actorId: step.actor?.id ?? null,
        gatewayId: step.gatewayId ?? null,
        gatewayReference: step.gatewayReference ?? null,
        payload: step.payload ?? null,
        response: step.response ?? null,
        notes: step.notes ?? null,
        attachmentPath: step.attachment?.path ?? null,
        attachmentUrl: step.attachment?.url ?? null,
      }),
    );
  }
}
