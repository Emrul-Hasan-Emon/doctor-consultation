import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { DocumentKind } from '../../enums';
import { AppBaseEntity } from '../base/app-base.entity';
import { Patient } from './patient.entity';

/**
 * A report, scan or photo in a patient's bag: added by the patient, a doctor or
 * the clinic (the creator columns say who). It is stored once and shared with
 * bookings through `appointment_document`. Files are private; links are signed
 * on read. Removing one soft-deletes it.
 */
@Entity('medical_document')
@Index(['patientId', 'id'])
@Index(['patientId', 'contentHash'])
export class MedicalDocument extends AppBaseEntity {
  @Column()
  patientId: number;

  @Column({ type: 'enum', enum: DocumentKind })
  kind: DocumentKind;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  description: string | null;

  /** SHA-256 of the file, so the same file is not kept twice. */
  @Column({ type: 'varchar', length: 64, nullable: true })
  contentHash: string | null;

  /** Storage key. */
  @Column({ type: 'varchar', length: 512 })
  filePath: string;

  @Column({ type: 'varchar', length: 100 })
  mimeType: string;

  @Column({ type: 'int' })
  sizeBytes: number;

  @ManyToOne(() => Patient, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'patientId' })
  patient: Relation<Patient>;
}
