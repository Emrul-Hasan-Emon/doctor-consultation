import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import {
  ActorType,
  AppointmentCategory,
  AppointmentStatus,
  PaymentStatus,
  VisitKind,
  WindowUnit,
} from '../../enums';
import { Patient } from '../patient/patient.entity';
import { Doctor } from '../doctor/doctor.entity';
import { Chamber } from '../chamber/chamber.entity';
import { ChamberTurn } from '../chamber/chamber-turn.entity';
import type { PatientDetails } from '../../interfaces/prescription';

@Entity('appointment')
@Index(['doctorId', 'appointmentDate', 'status'])
@Index(['patientId', 'appointmentDate'])
@Index(['chamberTurnId', 'appointmentDate'])
@Index('IDX_appointment_chamber_date', ['chamberId', 'appointmentDate'])
@Index('IDX_appointment_date_status', ['appointmentDate', 'status'])
/**
 * Double-booking guard: one live appointment per slot of a list. Cancelled
 * rows are outside the index, so a cancelled slot can be booked again.
 */
@Index(['chamberTurnId', 'appointmentDate', 'reportSerial', 'slotNumber'], {
  unique: true,
  where: `"status" <> 'CANCELLED'`,
})
export class Appointment extends AppBaseEntity {
  @Column()
  patientId: number;

  @Column()
  doctorId: number;

  @Column()
  chamberId: number;

  @Column()
  chamberTurnId: number;

  /** Local date (Asia/Dhaka), YYYY-MM-DD. */
  @Column({ type: 'date' })
  appointmentDate: string;

  /** 1-based position inside the turn's list. */
  @Column({ type: 'int' })
  slotNumber: number;

  /** The serial is in the turn's separate report show list. */
  @Column({ default: false })
  reportSerial: boolean;

  /** Snapshots: later turn edits must not rewrite history. */
  @Column({ type: 'time' })
  slotStartTime: string;

  @Column({ type: 'time' })
  slotEndTime: string;

  @Column({ type: 'int' })
  durationMinutes: number;

  @Column({ type: 'int' })
  fee: number;

  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.CONFIRMED,
  })
  status: AppointmentStatus;

  @Column({
    type: 'enum',
    enum: AppointmentCategory,
    default: AppointmentCategory.NEW,
  })
  category: AppointmentCategory;

  /** A copy of the payment's status, for quick lists and filters. */
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.DUE,
  })
  paymentStatus: PaymentStatus;

  @Column({ type: 'enum', enum: VisitKind, default: VisitKind.CONSULTATION })
  visitKind: VisitKind;

  /** The time frame that set the fee, as it was when booking. null: standard. */
  @Column({ type: 'int', nullable: true })
  feeWindowValue: number | null;

  @Column({ type: 'enum', enum: WindowUnit, nullable: true })
  feeWindowUnit: WindowUnit | null;

  /** The completed consultation the time frame was counted from. */
  @Column({ type: 'int', nullable: true })
  referenceAppointmentId: number | null;

  @ManyToOne(() => Appointment, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'referenceAppointmentId' })
  referenceAppointment: Relation<Appointment | null>;

  /** Demographics snapshot, editable while prescribing. */
  @Column({ type: 'jsonb', nullable: true })
  patientDetails: PatientDetails | null;

  @Column({ type: 'enum', enum: ActorType })
  bookedByType: ActorType;

  @Column({ type: 'int' })
  bookedById: number;

  @Column({ type: 'timestamptz', nullable: true })
  cancelledAt: Date | null;

  @Column({ type: 'enum', enum: ActorType, nullable: true })
  cancelledByType: ActorType | null;

  @Column({ type: 'int', nullable: true })
  cancelledById: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cancelReason: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date | null;

  /** When the patient was marked as arrived at the chamber, for the day's queue. */
  @Column({ type: 'timestamptz', nullable: true })
  arrivedAt: Date | null;

  @ManyToOne(() => Patient, (patient) => patient.appointments)
  @JoinColumn({ name: 'patientId' })
  patient: Relation<Patient>;

  @ManyToOne(() => Doctor)
  @JoinColumn({ name: 'doctorId' })
  doctor: Relation<Doctor>;

  @ManyToOne(() => Chamber)
  @JoinColumn({ name: 'chamberId' })
  chamber: Relation<Chamber>;

  @ManyToOne(() => ChamberTurn)
  @JoinColumn({ name: 'chamberTurnId' })
  chamberTurn: Relation<ChamberTurn>;
}
