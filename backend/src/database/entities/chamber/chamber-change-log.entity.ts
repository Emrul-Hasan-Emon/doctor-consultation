import { Column, Entity, Index } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { ChamberChangeKind } from '../../enums';

/** One field of a chamber that changed: what it was and what it became. */
export interface ChamberFieldChange {
  field: string;
  from: unknown;
  to: unknown;
}

/**
 * One saved change of a chamber, by the doctor, their staff or an admin. Who
 * and when are the tracker fields of the base entity. Append-only.
 */
@Entity('chamber_change_log')
@Index(['chamberId', 'id'])
export class ChamberChangeLog extends AppBaseEntity {
  @Column()
  chamberId: number;

  @Column()
  doctorId: number;

  @Column({ type: 'enum', enum: ChamberChangeKind })
  kind: ChamberChangeKind;

  /** Every field that changed, with its previous and new value. */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  changes: ChamberFieldChange[];
}
