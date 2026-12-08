import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { LinkApproval } from '../../enums';
import { AppBaseEntity } from '../base/app-base.entity';
import { Doctor } from '../doctor/doctor.entity';
import { Patient } from './patient.entity';

/**
 * Patient <-> Doctor association. Removing a link sets isActive = false so
 * appointments and prescriptions keep their history. A patient needs at least
 * one active link (service rule).
 */
@Entity('doctor_patient')
@Index(['doctorId', 'patientId'], { unique: true })
@Index(['doctorId', 'isActive'])
@Index(['patientId', 'isActive'])
export class DoctorPatient extends AppBaseEntity {
  @Column()
  doctorId: number;

  @Column()
  patientId: number;

  /**
   * Set when the patient asked to join with the doctor's key. Until the doctor
   * (or admin) approves, `isActive` stays false, so every list of the doctor's
   * patients leaves the patient out.
   */
  @Column({
    type: 'enum',
    enum: LinkApproval,
    default: LinkApproval.APPROVED,
  })
  approval: LinkApproval;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  deactivatedAt: Date | null;

  @ManyToOne(() => Doctor, (doctor) => doctor.doctorPatients)
  @JoinColumn({ name: 'doctorId' })
  doctor: Relation<Doctor>;

  @ManyToOne(() => Patient, (patient) => patient.doctorPatients)
  @JoinColumn({ name: 'patientId' })
  patient: Relation<Patient>;
}
