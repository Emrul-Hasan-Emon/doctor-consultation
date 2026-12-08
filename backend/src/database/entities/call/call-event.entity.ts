import { Column, Entity, Index } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { ActorType, CallEventType } from '../../enums';

/** Append-only timeline of a call. */
@Entity('call_event')
@Index(['callSessionId', 'occurredAt'])
export class CallEvent extends AppBaseEntity {
  @Column()
  callSessionId: number;

  @Index()
  @Column()
  appointmentId: number;

  @Column({ type: 'enum', enum: CallEventType })
  type: CallEventType;

  /** Who caused it. null: the provider or the system (a timeout). */
  @Column({ type: 'enum', enum: ActorType, nullable: true })
  actorType: ActorType | null;

  @Column({ type: 'int', nullable: true })
  actorId: number | null;

  /** The person in the room, as the provider names them. */
  @Column({ type: 'varchar', length: 80, nullable: true })
  identity: string | null;

  @Column({ type: 'timestamptz' })
  occurredAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  detail: Record<string, unknown> | null;
}
