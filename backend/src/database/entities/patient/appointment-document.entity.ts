import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { Appointment } from '../appointment/appointment.entity';
import { AppBaseEntity } from '../base/app-base.entity';
import { MedicalDocument } from './medical-document.entity';

/**
 * A document from the patient's bag shared with one booking. The doctor of the
 * booking can read it because of this row. Detaching soft-deletes it.
 */
@Entity('appointment_document')
@Index(['appointmentId', 'documentId'], {
  unique: true,
  where: '"deletedAt" IS NULL',
})
@Index(['documentId'])
export class AppointmentDocument extends AppBaseEntity {
  @Column()
  appointmentId: number;

  @Column()
  documentId: number;

  @ManyToOne(() => Appointment, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'appointmentId' })
  appointment: Relation<Appointment>;

  @ManyToOne(() => MedicalDocument, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'documentId' })
  document: Relation<MedicalDocument>;
}
