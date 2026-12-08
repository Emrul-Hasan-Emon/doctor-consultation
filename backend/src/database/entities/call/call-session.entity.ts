import { Column, Entity, Index } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { ActorType, CallEndReason, CallKind, CallStatus } from '../../enums';

/**
 * One call attempt of an online consultation. A doctor can call, hang up and
 * call again, so an appointment has many of these. Rows are never deleted: the
 * columns and the CallEvent rows are the log.
 */
@Entity('call_session')
@Index(['appointmentId', 'initiatedAt'])
@Index(['patientId', 'status'])
/** At most one call is live on an appointment at a time. */
@Index(['appointmentId'], {
  unique: true,
  where: `"status" IN ('RINGING', 'ANSWERED')`,
})
export class CallSession extends AppBaseEntity {
  @Column()
  appointmentId: number;

  @Column()
  doctorId: number;

  @Column()
  patientId: number;

  @Column({ type: 'enum', enum: CallKind })
  kind: CallKind;

  @Column({ type: 'enum', enum: CallStatus, default: CallStatus.RINGING })
  status: CallStatus;

  /** The provider's room for this attempt. */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 80 })
  room: string;

  @Column({ type: 'enum', enum: ActorType })
  initiatedByType: ActorType;

  @Column({ type: 'int' })
  initiatedById: number;

  @Column({ type: 'timestamptz' })
  initiatedAt: Date;

  /** After this moment an unanswered call counts as missed. */
  @Column({ type: 'timestamptz' })
  ringingUntil: Date;

  @Column({ type: 'timestamptz', nullable: true })
  answeredAt: Date | null;

  /** When the call stopped: rejected, cancelled, missed or hung up. */
  @Column({ type: 'timestamptz', nullable: true })
  endedAt: Date | null;

  @Column({ type: 'enum', enum: ActorType, nullable: true })
  endedByType: ActorType | null;

  @Column({ type: 'int', nullable: true })
  endedById: number | null;

  @Column({ type: 'enum', enum: CallEndReason, nullable: true })
  endReason: CallEndReason | null;

  /** Talk time: answered to ended. Ringing time is not counted. */
  @Column({ type: 'int', default: 0 })
  durationSeconds: number;
}
