import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { Chamber } from '../chamber/chamber.entity';
import { Doctor } from '../doctor/doctor.entity';
import type { PrescriptionLayout } from '../../interfaces/prescription-layout';

/**
 * One version of a doctor's prescription design. Rows are never edited: a save
 * adds a row, and the newest one of a doctor (or of one chamber) is current. A
 * completed prescription keeps pointing at the row it was completed with, so
 * background files are never deleted either. Removing a design soft-deletes
 * its rows.
 */
@Entity('prescription_template')
@Index(['doctorId', 'chamberId', 'id'])
export class PrescriptionTemplate extends AppBaseEntity {
  @Column()
  doctorId: number;

  /** Null is the doctor's design for every chamber without its own. */
  @Column({ type: 'int', nullable: true })
  chamberId: number | null;

  @Column({ type: 'jsonb' })
  layout: PrescriptionLayout;

  /** Private object keys. */
  @Column({ type: 'varchar', length: 1024, nullable: true })
  backgroundPath: string | null;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  nextBackgroundPath: string | null;

  /** False for pre-printed paper: the image only guides placement on screen. */
  @Column({ default: true })
  printBackground: boolean;

  @ManyToOne(() => Doctor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'doctorId' })
  doctor: Relation<Doctor>;

  @ManyToOne(() => Chamber, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chamberId' })
  chamber: Relation<Chamber> | null;
}
