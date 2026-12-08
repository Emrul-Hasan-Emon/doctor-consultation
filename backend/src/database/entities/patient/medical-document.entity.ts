import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { DocumentKind } from '../../enums';
import { Appointment } from '../appointment/appointment.entity';
import { AppBaseEntity } from '../base/app-base.entity';
import { Doctor } from '../doctor/doctor.entity';
import { Patient } from './patient.entity';

/**
 * A report, scan or photo given for a patient: by the patient, the doctor or
 * the clinic (the creator columns say who). Files are private; links are signed
 * on read. Removing one soft-deletes it.
 */
@Entity('medical_document')
@Index(['patientId', 'id'])
@Index(['patientId', 'doctorId', 'id'])
export class MedicalDocument extends AppBaseEntity {
  @Column()
  patientId: number;

  /** The doctor it was given for. */
  @Column({ type: 'int', nullable: true })
  doctorId: number | null;

  /** Set when it was attached to a booking. */
  @Index()
  @Column({ type: 'int', nullable: true })
  appointmentId: number | null;

  @Column({ type: 'enum', enum: DocumentKind })
  kind: DocumentKind;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title: string | null;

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

  @ManyToOne(() => Doctor, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'doctorId' })
  doctor: Relation<Doctor> | null;

  @ManyToOne(() => Appointment, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'appointmentId' })
  appointment: Relation<Appointment> | null;
}
