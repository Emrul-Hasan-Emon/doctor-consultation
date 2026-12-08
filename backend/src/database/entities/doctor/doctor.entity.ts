import {
  Column,
  Entity,
  Index,
  JoinColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { DoctorStatus, Weekday } from '../../enums';
import { AppBaseEntity } from '../base/app-base.entity';
import { UserAccount } from '../identity/user-account.entity';
import { DoctorStaff } from './doctor-staff.entity';
import { Chamber } from '../chamber/chamber.entity';
import { DoctorOffDate } from './doctor-off-date.entity';
import { DoctorPatient } from '../patient/doctor-patient.entity';

/** Mobile, email and password live on the linked UserAccount. */
@Entity('doctor')
// GIN indexes, created by hand in a migration.
@Index('IDX_doctor_specialityIds', { synchronize: false })
@Index('IDX_doctor_degreeIds', { synchronize: false })
@Index('IDX_doctor_hospitalIds', { synchronize: false })
export class Doctor extends AppBaseEntity {
  @Index({ unique: true })
  @Column()
  accountId: number;

  @OneToOne(() => UserAccount)
  @JoinColumn({ name: 'accountId' })
  account: Relation<UserAccount>;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nameBN: string | null;

  /** Storage key and public URL of the photo. */
  @Column({ type: 'varchar', length: 512, nullable: true })
  profilePicPath: string | null;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  profilePicUrl: string | null;

  /** Private file: the API hands out short-lived links, not this URL. */
  @Column({ type: 'varchar', length: 512, nullable: true })
  signaturePath: string | null;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  signatureUrl: string | null;

  /** Six characters a patient types in the app to ask to join this doctor. */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 6, nullable: true })
  accessKey: string | null;

  @Column({ type: 'int', nullable: true })
  experience: number | null;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100, nullable: true })
  bmdcCode: string | null;

  @Column({ type: 'date', nullable: true })
  bmdcExpiryDate: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  workingAt: string | null;

  @Column({ type: 'text', nullable: true })
  workingAtBN: string | null;

  @Column({ type: 'text', nullable: true })
  biography: string | null;

  @Column({ type: 'text', nullable: true })
  biographyBN: string | null;

  /**
   * Default minutes per patient. Copied onto each new chamber turn, so changing
   * it later does not shift slots on existing turns.
   */
  @Column({ type: 'int', default: 15 })
  consultationDurationMinutes: number;

  /** Default follow-up window (days) when the prescription sets none. */
  @Column({ type: 'int', nullable: true })
  defaultFollowUpDays: number | null;

  /** Consultation fee (BDT). */
  @Column({ type: 'int', default: 0 })
  fee: number;

  /** Follow-up consultation fee (BDT). */
  @Column({ type: 'int', default: 0 })
  followupFee: number;

  /** Platform commission percent on a consultation, 0 to 100. */
  @Column({ type: 'float', nullable: true })
  commission: number | null;

  /** Platform commission percent on a follow-up, 0 to 100. */
  @Column({ type: 'float', default: 10 })
  followupCommission: number;

  /** Shown in patient-facing lists. Separate from isActive (login and booking). */
  @Column({ default: true })
  isVisible: boolean;

  /** Headline working days, shown on the profile. Chambers hold the real schedule. */
  @Column({ type: 'int', array: true, nullable: true })
  workDays: Weekday[] | null;

  /** Visible and bookable. Login is controlled by UserAccount.isActive. */
  @Column({ default: true })
  isActive: boolean;

  /** The first one is the primary speciality (it picks the prescription form). */
  @Column({ type: 'int', array: true, default: () => "'{}'" })
  specialityIds: number[];

  /** In the order they are shown after the name. */
  @Column({ type: 'int', array: true, default: () => "'{}'" })
  degreeIds: number[];

  /** Hospitals the doctor sits in. */
  @Column({ type: 'int', array: true, default: () => "'{}'" })
  hospitalIds: number[];

  /** Admin review. Patients see and book only APPROVED and active doctors. */
  @Column({ type: 'enum', enum: DoctorStatus, default: DoctorStatus.PENDING })
  status: DoctorStatus;

  @Column({ type: 'int', nullable: true })
  presentDivisionId: number | null;

  @Column({ type: 'int', nullable: true })
  presentDistrictId: number | null;

  @Column({ type: 'int', nullable: true })
  presentAreaId: number | null;

  @Column({ type: 'int', nullable: true })
  presentSubAreaId: number | null;

  @Column({ type: 'text', nullable: true })
  presentAddress: string | null;

  @Column({ type: 'int', nullable: true })
  permanentDivisionId: number | null;

  @Column({ type: 'int', nullable: true })
  permanentDistrictId: number | null;

  @Column({ type: 'int', nullable: true })
  permanentAreaId: number | null;

  @Column({ type: 'int', nullable: true })
  permanentSubAreaId: number | null;

  @Column({ type: 'text', nullable: true })
  permanentAddress: string | null;

  @OneToMany(() => DoctorStaff, (staff) => staff.doctor)
  staff: Relation<DoctorStaff[]>;

  @OneToMany(() => Chamber, (chamber) => chamber.doctor)
  chambers: Relation<Chamber[]>;

  @OneToMany(() => DoctorOffDate, (offDate) => offDate.doctor)
  offDates: Relation<DoctorOffDate[]>;

  @OneToMany(() => DoctorPatient, (link) => link.doctor)
  doctorPatients: Relation<DoctorPatient[]>;
}
