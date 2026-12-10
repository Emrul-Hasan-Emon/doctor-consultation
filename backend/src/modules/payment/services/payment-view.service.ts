import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { Appointment, Payment } from '../../../database/entities';
import {
  AppointmentStatus,
  ChamberPaymentMode,
  PaymentMethod,
  PaymentStatus,
} from '../../../database/enums';
import { UploadService } from '../../shared/upload/upload.service';
import { PaymentViewDto } from '../dtos/payment.dto';

export type PaymentViewer = 'ADMIN' | 'DOCTOR' | 'PATIENT';

const OPEN = [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED];

/** A payment and its history, as one role may see it. */
@Injectable()
export class PaymentViewService {
  constructor(
    private readonly db: DatabaseService,
    private readonly uploads: UploadService,
  ) {}

  async forAppointment(
    appointment: Pick<Appointment, 'id' | 'status' | 'chamberId'>,
    viewer: PaymentViewer,
  ): Promise<PaymentViewDto | null> {
    const payment = await this.db.paymentRepository.findOne({
      where: { appointmentId: appointment.id },
      relations: { gateway: true },
    });
    if (!payment) return null;
    const [logs, chamber] = await Promise.all([
      this.db.paymentStatusLogRepository.find({
        where: { paymentId: payment.id },
        order: { id: 'ASC' },
      }),
      this.db.chamberRepository.findOne({
        select: { id: true, paymentMode: true },
        where: { id: appointment.chamberId },
        withDeleted: true,
      }),
    ]);
    const gateways = new Map(
      (
        await this.db.paymentGatewayRepository.find({
          select: { id: true, name: true },
          withDeleted: true,
        })
      ).map((g) => [g.id, g.name]),
    );
    const history = await Promise.all(
      logs.map(async (l) => ({
        id: l.id,
        event: l.event,
        previousStatus: l.previousStatus,
        currentStatus: l.currentStatus,
        actorType: l.actorType,
        actorName: l.creatorName,
        gatewayName: l.gatewayId ? (gateways.get(l.gatewayId) ?? null) : null,
        gatewayReference: l.gatewayReference,
        notes: l.notes,
        attachmentUrl: await this.uploads.url(
          l.attachmentPath,
          l.attachmentUrl,
        ),
        ...(viewer === 'ADMIN'
          ? { payload: l.payload, response: l.response }
          : {}),
        createdAt: l.createdAt,
      })),
    );
    const open = OPEN.includes(appointment.status);
    const manual =
      payment.method === null || payment.method === PaymentMethod.CASH;
    return {
      id: payment.id,
      amount: payment.amount,
      status: payment.status,
      method: payment.method,
      gateway: payment.gateway
        ? {
            id: payment.gateway.id,
            name: payment.gateway.name,
            slug: payment.gateway.slug,
            iconUrl: await this.uploads.url(
              payment.gateway.iconPath,
              payment.gateway.iconUrl,
            ),
            description: payment.gateway.description,
          }
        : null,
      transactionId: payment.transactionId,
      payerInfo: payment.payerInfo as Record<string, unknown> | null,
      paidAt: payment.paidAt,
      holdExpiresAt: payment.holdExpiresAt,
      canPayOnline:
        viewer === 'PATIENT' &&
        payment.status === PaymentStatus.DUE &&
        open &&
        chamber?.paymentMode !== ChamberPaymentMode.CASH_ONLY,
      canManage:
        viewer !== 'PATIENT' &&
        appointment.status !== AppointmentStatus.CANCELLED &&
        ((payment.status === PaymentStatus.DUE && manual) ||
          (payment.status === PaymentStatus.PAID &&
            payment.method === PaymentMethod.CASH &&
            payment.amount > 0)),
      history,
    };
  }

  /** Used by other services that only need the row. */
  find(appointmentId: number): Promise<Payment | null> {
    return this.db.paymentRepository.findOne({ where: { appointmentId } });
  }
}
