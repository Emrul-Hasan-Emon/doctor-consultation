import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { VisitKind, WindowUnit } from '../../enums';
import { Chamber } from './chamber.entity';

/**
 * A fee that applies within a time frame after the patient's last completed
 * consultation in this chamber. The consultation fee with no time frame is
 * `Chamber.fee`, so every rule here has one. Report show rules exist only when
 * the chamber charges for report shows.
 */
@Entity('chamber_fee_rule')
@Check('CHK_fee_rule_window', '"withinValue" > 0')
@Check('CHK_fee_rule_fee', '"fee" >= 0')
@Index(['chamberId', 'kind', 'withinValue', 'withinUnit'], {
  unique: true,
  where: '"deletedAt" IS NULL',
})
export class ChamberFeeRule extends AppBaseEntity {
  @Column()
  chamberId: number;

  @Column({ type: 'enum', enum: VisitKind })
  kind: VisitKind;

  @Column({ type: 'int' })
  withinValue: number;

  @Column({ type: 'enum', enum: WindowUnit })
  withinUnit: WindowUnit;

  /** BDT. May be 0. */
  @Column({ type: 'int' })
  fee: number;

  @ManyToOne(() => Chamber, (chamber) => chamber.feeRules)
  @JoinColumn({ name: 'chamberId' })
  chamber: Relation<Chamber>;
}
