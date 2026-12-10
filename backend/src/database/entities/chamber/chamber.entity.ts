import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { ChamberPaymentMode, ChamberType, ReportSerialMode } from '../../enums';
import { Doctor } from '../doctor/doctor.entity';
import { Hospital } from '../doctor/hospital.entity';
import { Division } from '../location/division.entity';
import { District } from '../location/district.entity';
import { ChamberDay } from './chamber-day.entity';
import { ChamberFeeRule } from './chamber-fee-rule.entity';

@Entity('chamber')
@Check(
  'CHK_chamber_hospital',
  `("chamberType" = 'HOSPITAL') = ("hospitalId" IS NOT NULL)`,
)
@Check(
  'CHK_chamber_place',
  `"chamberType" = 'ONLINE' OR ("divisionId" IS NOT NULL AND "districtId" IS NOT NULL AND "address" IS NOT NULL)`,
)
@Check('CHK_chamber_fee', '"fee" >= 0')
// Partial unique index, created by hand in a migration.
@Index('IDX_chamber_one_online', { synchronize: false })
export class Chamber extends AppBaseEntity {
  @Index()
  @Column()
  doctorId: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nameBN: string | null;

  @Column({ type: 'enum', enum: ChamberType })
  chamberType: ChamberType;

  /** Required iff chamberType = HOSPITAL. */
  @Column({ type: 'int', nullable: true })
  hospitalId: number | null;

  /** null for ONLINE, as are districtId and address. */
  @Column({ type: 'int', nullable: true })
  divisionId: number | null;

  @Column({ type: 'int', nullable: true })
  districtId: number | null;

  @Column({ type: 'text', nullable: true })
  address: string | null;

  /** Standard consultation fee (BDT): used when no time frame covers a visit. */
  @Column({ type: 'int', default: 0 })
  fee: number;

  /** Whether patients may pay at the chamber, online in advance, or must pay in advance. */
  @Column({
    type: 'enum',
    enum: ChamberPaymentMode,
    default: ChamberPaymentMode.CASH_OR_ADVANCE,
  })
  paymentMode: ChamberPaymentMode;

  /** Off: a report show is free. On: its fee comes from the report rules. */
  @Column({ default: false })
  chargesReportFee: boolean;

  @Column({
    type: 'enum',
    enum: ReportSerialMode,
    default: ReportSerialMode.SHARED,
  })
  reportSerialMode: ReportSerialMode;

  @Column({ type: 'text', nullable: true })
  addressBN: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'text', nullable: true })
  descriptionBN: string | null;

  /** How far ahead patients may book. */
  @Column({ type: 'int', default: 30 })
  advanceBookingDays: number;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Doctor, (doctor) => doctor.chambers)
  @JoinColumn({ name: 'doctorId' })
  doctor: Relation<Doctor>;

  @ManyToOne(() => Hospital, (hospital) => hospital.chambers, {
    nullable: true,
  })
  @JoinColumn({ name: 'hospitalId' })
  hospital: Relation<Hospital | null>;

  @ManyToOne(() => Division, { nullable: true })
  @JoinColumn({ name: 'divisionId' })
  division: Relation<Division | null>;

  @ManyToOne(() => District, { nullable: true })
  @JoinColumn({ name: 'districtId' })
  district: Relation<District | null>;

  @OneToMany(() => ChamberDay, (day) => day.chamber)
  days: Relation<ChamberDay[]>;

  @OneToMany(() => ChamberFeeRule, (rule) => rule.chamber)
  feeRules: Relation<ChamberFeeRule[]>;
}
