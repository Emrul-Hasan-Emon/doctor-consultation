import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { EntityManager, QueryFailedError } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import {
  Appointment,
  AppointmentStatusLog,
  Chamber,
  Payment,
} from '../../../database/entities';
import {
  ActorType,
  AppointmentStatus,
  ChamberPaymentMode,
  PaymentEvent,
  PaymentMethod,
  PaymentStatus,
  UserType,
} from '../../../database/enums';
import type { AuthActor } from '../../auth/types/auth-actor';
import { UploadService } from '../../shared/upload/upload.service';
import {
  GatewayCallbackDto,
  PaymentGatewayChoiceDto,
  PaymentViewDto,
  StartPaymentDto,
  StartPaymentResultDto,
} from '../dtos/payment.dto';
import { CallbackFields } from '../gateways/gateway-adapter';
import { GatewayRegistry } from '../gateways/gateway-registry';
import { sign } from '../gateways/gateway-adapter';
import { validatePayerInfo } from '../utils/payer-info';
import { PaymentCoreService, PaymentActor } from './payment-core.service';
import { PaymentViewer, PaymentViewService } from './payment-view.service';

const OPEN = [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED];

const actorOf = (actor: AuthActor): PaymentActor => ({
  type: actor.type as unknown as ActorType,
  id: actor.profileId,
});
const viewerOf = (actor: AuthActor): PaymentViewer =>
  actor.type === UserType.ADMIN
    ? 'ADMIN'
    : actor.type === UserType.PATIENT
      ? 'PATIENT'
      : 'DOCTOR';

const isUniqueViolation = (e: unknown) =>
  e instanceof QueryFailedError &&
  (e.driverError as { code?: string } | undefined)?.code === '23505';

export interface ProofFile {
  buffer: Buffer;
  size: number;
}

/** Marking paid by hand, paying online, and what a gateway tells us back. */
@Injectable()
export class PaymentService {
  constructor(
    private readonly db: DatabaseService,
    private readonly core: PaymentCoreService,
    private readonly views: PaymentViewService,
    private readonly gateways: GatewayRegistry,
    private readonly uploads: UploadService,
  ) {}

  // ------------------------------------------------------------ by hand

  /** Admin, doctor or staff: the patient paid in cash. */
  markPaid(
    actor: AuthActor,
    appointmentId: number,
    notes: string | undefined,
    proof: ProofFile | undefined,
  ): Promise<PaymentViewDto> {
    return this.manual(
      actor,
      appointmentId,
      proof,
      async (m, payment, a, att) => {
        this.assertManual(payment, a);
        if (payment.status !== PaymentStatus.DUE) {
          throw new ConflictException('This payment is already paid');
        }
        await this.core.apply(m, payment, {
          event: PaymentEvent.MARKED_PAID,
          to: PaymentStatus.PAID,
          actor: actorOf(actor),
          notes: notes?.trim() || null,
          attachment: att,
          patch: {
            method: PaymentMethod.CASH,
            paidAt: new Date(),
            holdExpiresAt: null,
          },
        });
        await this.confirmIfHeld(m, a, actor);
      },
    );
  }

  /** Admin, doctor or staff: take a cash payment back to due. Notes are needed. */
  revert(
    actor: AuthActor,
    appointmentId: number,
    notes: string,
    proof: ProofFile | undefined,
  ): Promise<PaymentViewDto> {
    const text = notes?.trim();
    if (!text) {
      throw new BadRequestException('Say why the payment is taken back');
    }
    return this.manual(
      actor,
      appointmentId,
      proof,
      async (m, payment, a, att) => {
        this.assertManual(payment, a);
        if (payment.status !== PaymentStatus.PAID) {
          throw new ConflictException('Only a paid payment can be taken back');
        }
        if (payment.method !== PaymentMethod.CASH) {
          throw new ConflictException(
            'An online payment cannot be taken back here',
          );
        }
        await this.core.apply(m, payment, {
          event: PaymentEvent.REVERTED_TO_DUE,
          to: PaymentStatus.DUE,
          actor: actorOf(actor),
          notes: text,
          attachment: att,
          patch: { paidAt: null },
        });
      },
    );
  }

  private assertManual(payment: Payment, a: Appointment) {
    if (a.status === AppointmentStatus.CANCELLED) {
      throw new ConflictException('The appointment is cancelled');
    }
    // A due payment has received no money, even after a failed online try,
    // so cash can still settle it. Only paid online payments are locked.
    if (payment.status === PaymentStatus.DUE) return;
    if (payment.method !== null && payment.method !== PaymentMethod.CASH) {
      throw new ConflictException(
        'This is an online payment: it cannot be changed by hand',
      );
    }
  }

  private async manual(
    actor: AuthActor,
    appointmentId: number,
    proof: ProofFile | undefined,
    run: (
      m: EntityManager,
      payment: Payment,
      appointment: Appointment,
      attachment: { path: string; url: string } | null,
    ) => Promise<void>,
  ): Promise<PaymentViewDto> {
    if (actor.type === UserType.PATIENT) {
      throw new NotFoundException('Appointment not found');
    }
    const found = await this.db.appointmentRepository.findOne({
      where: { id: appointmentId },
    });
    if (
      !found ||
      (actor.type !== UserType.ADMIN && found.doctorId !== actor.doctorId)
    ) {
      throw new NotFoundException('Appointment not found');
    }
    const stored = proof
      ? await this.uploads.saveDocument(proof, 'paymentProof')
      : null;
    try {
      await this.db.transaction(async (m) => {
        const payment = await this.core.lock(m, appointmentId);
        if (!payment) throw new NotFoundException('Payment not found');
        const appointment = await m
          .getRepository(Appointment)
          .findOneByOrFail({ id: appointmentId });
        await run(
          m,
          payment,
          appointment,
          stored ? { path: stored.path, url: stored.url } : null,
        );
      });
    } catch (error) {
      await this.uploads.remove(stored?.path);
      throw error;
    }
    return this.view(appointmentId, viewerOf(actor));
  }

  // ------------------------------------------------------------- online

  /** The gateways a patient can pick, for PAY NOW. */
  async gatewayChoices(): Promise<PaymentGatewayChoiceDto[]> {
    const rows = await this.db.paymentGatewayRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
    return Promise.all(
      rows.map(async (g) => ({
        id: g.id,
        name: g.name,
        slug: g.slug,
        iconUrl: await this.uploads.url(g.iconPath, g.iconUrl),
        description: g.description,
      })),
    );
  }

  /**
   * PAY NOW. The same payment is used every time: a try only adds to its
   * history, and the payment stays due until the gateway says it is paid.
   */
  async start(
    actor: AuthActor,
    appointmentId: number,
    dto: StartPaymentDto,
  ): Promise<StartPaymentResultDto> {
    const appointment = await this.ownAppointment(actor, appointmentId);
    const gateway = await this.db.paymentGatewayRepository.findOne({
      where: { id: dto.gatewayId },
    });
    if (!gateway || !gateway.isActive) {
      throw new BadRequestException('This payment gateway is not available');
    }
    const payerInfo = validatePayerInfo(dto.method, dto.payerInfo);
    const payment = await this.db.paymentRepository.findOne({
      where: { appointmentId },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    this.assertPayable(payment, appointment, await this.chamberOf(appointment));

    const adapter = this.gateways.forSlug(gateway.slug);
    const reference = randomUUID();
    const result = await adapter.initiate({
      reference,
      amount: payment.amount,
      appointmentId,
      payer: payerInfo,
    });

    await this.db.transaction(async (m) => {
      const locked = await this.core.lock(m, appointmentId);
      if (!locked) throw new NotFoundException('Payment not found');
      const current = await m
        .getRepository(Appointment)
        .findOneByOrFail({ id: appointmentId });
      this.assertPayable(locked, current, await this.chamberOf(current, m));
      await this.core.apply(m, locked, {
        event: PaymentEvent.GATEWAY_INITIATED,
        actor: actorOf(actor),
        gatewayId: gateway.id,
        gatewayReference: reference,
        payload: result.payload,
        response: result.response,
        notes: 'Payment started',
        patch: {
          method: dto.method as unknown as PaymentMethod,
          gatewayId: gateway.id,
          payerInfo,
          // Time to pay is given again for each try.
          holdExpiresAt: locked.holdExpiresAt
            ? new Date(Date.now() + this.core.holdMinutes * 60_000)
            : null,
        },
      });
    });
    return {
      reference,
      amount: payment.amount,
      gateway: (await this.gatewayChoices()).find((g) => g.id === gateway.id)!,
      sandbox: adapter.sandbox,
      redirectUrl: result.redirectUrl,
    };
  }

  /** A test gateway's "I paid" or "it failed": signed and handled as any callback. */
  async sandboxComplete(
    actor: AuthActor,
    appointmentId: number,
    reference: string,
    outcome: 'SUCCESS' | 'FAILED',
  ): Promise<PaymentViewDto> {
    await this.ownAppointment(actor, appointmentId);
    if (!this.gateways.sandboxAllowed) {
      throw new NotFoundException('Not found');
    }
    const attempt = await this.db.paymentStatusLogRepository.findOne({
      where: {
        gatewayReference: reference,
        event: PaymentEvent.GATEWAY_INITIATED,
      },
    });
    const payment = attempt
      ? await this.db.paymentRepository.findOne({
          where: { id: attempt.paymentId },
        })
      : null;
    if (!attempt || !payment || payment.appointmentId !== appointmentId) {
      throw new NotFoundException('Payment attempt not found');
    }
    const fields: CallbackFields = {
      reference,
      status: outcome,
      amount: payment.amount,
      transactionId: outcome === 'SUCCESS' ? `SBX-${randomUUID()}` : null,
    };
    await this.handleCallback(await this.slugOf(attempt.gatewayId), {
      ...fields,
      signature: sign(this.gateways.secret, fields),
    });
    return this.view(appointmentId, 'PATIENT');
  }

  private async slugOf(gatewayId: number | null): Promise<string> {
    if (!gatewayId) return 'sandbox';
    const gateway = await this.db.paymentGatewayRepository.findOneOrFail({
      where: { id: gatewayId },
      withDeleted: true,
    });
    return gateway.slug;
  }

  /**
   * A gateway reports a payment. Checked by signature, matched to the try that
   * started it, and safe to receive twice.
   */
  async handleCallback(
    slug: string,
    body: GatewayCallbackDto,
  ): Promise<{ received: true; status: PaymentStatus }> {
    const adapter = this.gateways.forSlug(slug);
    const fields: CallbackFields = {
      reference: body.reference,
      status: body.status,
      amount: body.amount,
      transactionId: body.transactionId ?? null,
    };
    if (!adapter.verify(fields, body.signature)) {
      throw new BadRequestException('The callback could not be verified');
    }
    const attempt = await this.db.paymentStatusLogRepository.findOne({
      where: {
        gatewayReference: body.reference,
        event: PaymentEvent.GATEWAY_INITIATED,
      },
    });
    if (!attempt) throw new NotFoundException('Unknown payment reference');
    const raw = { ...fields } as Record<string, unknown>;

    return this.db.transaction(async (m) => {
      const payment = await m
        .getRepository(Payment)
        .createQueryBuilder('p')
        .setLock('pessimistic_write')
        .where('p.id = :id', { id: attempt.paymentId })
        .getOneOrFail();
      const appointment = await m
        .getRepository(Appointment)
        .findOneByOrFail({ id: payment.appointmentId });
      const step = {
        actor: null,
        gatewayId: attempt.gatewayId,
        gatewayReference: body.reference,
        response: raw,
      };

      // The same news again, or news of a payment already settled.
      if (payment.status !== PaymentStatus.DUE) {
        await this.core.apply(m, payment, {
          ...step,
          event: PaymentEvent.GATEWAY_DUPLICATE,
          notes: `Gateway reported ${body.status} but the payment is already ${payment.status}`,
        });
        return { received: true as const, status: payment.status };
      }
      if (body.status === 'FAILED' || body.amount !== payment.amount) {
        await this.core.apply(m, payment, {
          ...step,
          event: PaymentEvent.GATEWAY_FAILED,
          notes:
            body.status === 'FAILED'
              ? 'The payment did not go through'
              : `The amount ${body.amount} did not match ${payment.amount}`,
        });
        return { received: true as const, status: payment.status };
      }
      try {
        await m.transaction(async (inner) => {
          await this.core.apply(inner, payment, {
            ...step,
            event: PaymentEvent.GATEWAY_PAID,
            to: PaymentStatus.PAID,
            notes: 'Paid online',
            patch: {
              transactionId: body.transactionId ?? null,
              paidAt: new Date(),
              holdExpiresAt: null,
            },
          });
        });
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        payment.status = PaymentStatus.DUE;
        payment.transactionId = null;
        await this.core.apply(m, payment, {
          ...step,
          event: PaymentEvent.GATEWAY_FAILED,
          notes: 'This transaction id was already used for another payment',
        });
        return { received: true as const, status: payment.status };
      }
      if (appointment.status === AppointmentStatus.CANCELLED) {
        await this.core.apply(m, payment, {
          ...step,
          event: PaymentEvent.REFUND_DUE,
          to: PaymentStatus.REFUND_DUE,
          notes: 'Paid after the appointment was cancelled: to be refunded',
        });
      } else {
        await this.confirmIfHeld(m, appointment, null);
      }
      return { received: true as const, status: payment.status };
    });
  }

  // ---------------------------------------------------------- shared

  view(appointmentId: number, viewer: PaymentViewer): Promise<PaymentViewDto> {
    return this.db.appointmentRepository
      .findOneOrFail({
        select: { id: true, status: true, chamberId: true },
        where: { id: appointmentId },
      })
      .then((a) => this.views.forAppointment(a, viewer))
      .then((v) => {
        if (!v) throw new NotFoundException('Payment not found');
        return v;
      });
  }

  /** A paid advance booking is confirmed: it was waiting only for the money. */
  private async confirmIfHeld(
    m: EntityManager,
    appointment: Appointment,
    actor: AuthActor | null,
  ): Promise<void> {
    if (appointment.status !== AppointmentStatus.PENDING) return;
    const chamber = await this.chamberOf(appointment, m);
    if (chamber?.paymentMode !== ChamberPaymentMode.ADVANCE_ONLY) return;
    await m
      .getRepository(Appointment)
      .update(appointment.id, { status: AppointmentStatus.CONFIRMED });
    const repo = m.getRepository(AppointmentStatusLog);
    await repo.save(
      repo.create({
        appointmentId: appointment.id,
        fromStatus: AppointmentStatus.PENDING,
        toStatus: AppointmentStatus.CONFIRMED,
        actorType: actor
          ? (actor.type as unknown as ActorType)
          : ActorType.PATIENT,
        actorId: actor ? actor.profileId : appointment.patientId,
        reason: 'Advance payment received',
      }),
    );
  }

  private assertPayable(
    payment: Payment,
    appointment: Appointment,
    chamber: Pick<Chamber, 'paymentMode'> | null,
  ) {
    if (!OPEN.includes(appointment.status)) {
      throw new ConflictException(
        'Only an appointment that has not started can be paid for online',
      );
    }
    if (payment.status !== PaymentStatus.DUE) {
      throw new ConflictException('This appointment is already paid');
    }
    if (chamber?.paymentMode === ChamberPaymentMode.CASH_ONLY) {
      throw new ConflictException('This chamber takes cash only');
    }
  }

  private chamberOf(a: Appointment, m?: EntityManager) {
    return (m ?? this.db.manager)
      .getRepository(Chamber)
      .findOne({ where: { id: a.chamberId }, withDeleted: true });
  }

  private async ownAppointment(actor: AuthActor, id: number) {
    const a = await this.db.appointmentRepository.findOne({ where: { id } });
    if (
      !a ||
      actor.type !== UserType.PATIENT ||
      a.patientId !== actor.profileId
    ) {
      throw new NotFoundException('Appointment not found');
    }
    return a;
  }
}
