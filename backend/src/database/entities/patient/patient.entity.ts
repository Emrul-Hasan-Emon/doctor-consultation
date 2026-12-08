import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { UserAccount } from '../identity/user-account.entity';
import { District } from '../location/district.entity';
import { Division } from '../location/division.entity';
import { DoctorPatient } from './doctor-patient.entity';
import { Appointment } from '../appointment/appointment.entity';
import { Gender } from '../../enums';

/** Mobile lives on the linked UserAccount (unique per live patient). */
@Entity('patient')
export class Patient extends AppBaseEntity {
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

  /** Empty until the patient fills in their profile. */
  @Index()
  @Column({ type: 'int', nullable: true })
  divisionId: number | null;

  @Index()
  @Column({ type: 'int', nullable: true })
  districtId: number | null;

  @Column({ type: 'enum', enum: Gender, nullable: true })
  gender: Gender | null;

  /** Age is worked out from this, so it never goes stale. */
  @Column({ type: 'date', nullable: true })
  dateOfBirth: string | null;

  @Column({ type: 'numeric', precision: 5, scale: 1, nullable: true })
  heightCm: string | null;

  @Column({ type: 'numeric', precision: 5, scale: 1, nullable: true })
  weightKg: string | null;

  @Column({ type: 'varchar', length: 5, nullable: true })
  bloodGroup: string | null;

  @Column({ type: 'text', nullable: true })
  address: string | null;

  @Column({ type: 'text', nullable: true })
  addressBN: string | null;

  /** Storage key and public URL of the photo. */
  @Column({ type: 'varchar', length: 512, nullable: true })
  profilePicPath: string | null;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  profilePicUrl: string | null;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Division, { nullable: true })
  @JoinColumn({ name: 'divisionId' })
  division: Relation<Division> | null;

  @ManyToOne(() => District, { nullable: true })
  @JoinColumn({ name: 'districtId' })
  district: Relation<District> | null;

  @OneToMany(() => DoctorPatient, (link) => link.patient)
  doctorPatients: Relation<DoctorPatient[]>;

  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  appointments: Relation<Appointment[]>;
}
