import { Column, Entity, Index } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { ActorType, PaymentEvent, PaymentStatus } from '../../enums';

/**
 * Append-only history of a payment: every status change, and every talk with a
 * gateway even when the status stays the same.
 */
@Entity('payment_status_log')
export class PaymentStatusLog extends AppBaseEntity {
  @Index()
  @Column()
  paymentId: number;

  @Column({ type: 'enum', enum: PaymentEvent })
  event: PaymentEvent;

  @Column({ type: 'enum', enum: PaymentStatus, nullable: true })
  previousStatus: PaymentStatus | null;

  @Column({ type: 'enum', enum: PaymentStatus })
  currentStatus: PaymentStatus;

  @Column({ type: 'enum', enum: ActorType, nullable: true })
  actorType: ActorType | null;

  @Column({ type: 'int', nullable: true })
  actorId: number | null;

  @Column({ type: 'int', nullable: true })
  gatewayId: number | null;

  /** Ties a gateway's answer to the try that started it. */
  @Index()
  @Column({ type: 'varchar', length: 255, nullable: true })
  gatewayReference: string | null;

  /** What was sent to the gateway. */
  @Column({ type: 'jsonb', nullable: true })
  payload: Record<string, unknown> | null;

  /** What the gateway sent back, as it came. */
  @Column({ type: 'jsonb', nullable: true })
  response: Record<string, unknown> | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'varchar', length: 512, nullable: true })
  attachmentPath: string | null;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  attachmentUrl: string | null;
}
