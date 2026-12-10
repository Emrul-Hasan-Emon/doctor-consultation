import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { PaymentMethod, PaymentStatus } from '../../enums';
import { Appointment } from './appointment.entity';
import { PaymentGateway } from '../system/payment-gateway.entity';

/**
 * Who paid and from where, by method, always with its `type`. MFS: provider and
 * mobile. BANK: bank name, account holder, account number, branch, routing
 * number. CARD: holder, last four digits, brand. Open to more methods later.
 */
export type PayerInfo = { type: string } & Record<string, unknown>;

/** The one payment of an appointment. Gateway tries are kept in its history. */
@Entity('payment')
@Index(['gatewayId', 'transactionId'], {
  unique: true,
  where: `"transactionId" IS NOT NULL`,
})
@Index(['doctorId', 'status'])
@Index(['patientId', 'status'])
export class Payment extends AppBaseEntity {
  @Index({ unique: true })
  @Column()
  appointmentId: number;

  /** Copied from the appointment, for lists and filters. */
  @Column()
  patientId: number;

  @Column()
  doctorId: number;

  @Column()
  chamberId: number;

  /** BDT, the fee of the appointment. */
  @Column({ type: 'int' })
  amount: number;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.DUE,
  })
  status: PaymentStatus;

  /** null while an advance payment has not been started. */
  @Column({ type: 'enum', enum: PaymentMethod, nullable: true })
  method: PaymentMethod | null;

  @Column({ type: 'int', nullable: true })
  gatewayId: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  transactionId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  payerInfo: PayerInfo | null;

  @Column({ type: 'timestamptz', nullable: true })
  paidAt: Date | null;

  /** An unpaid advance booking is cancelled once this has passed. */
  @Column({ type: 'timestamptz', nullable: true })
  holdExpiresAt: Date | null;

  @OneToOne(() => Appointment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'appointmentId' })
  appointment: Relation<Appointment>;

  @ManyToOne(() => PaymentGateway, { nullable: true })
  @JoinColumn({ name: 'gatewayId' })
  gateway: Relation<PaymentGateway | null>;
}
