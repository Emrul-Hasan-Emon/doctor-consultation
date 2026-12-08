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

  @Index()
  @Column()
  divisionId: number;

  @Index()
  @Column()
  districtId: number;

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

  @ManyToOne(() => Division)
  @JoinColumn({ name: 'divisionId' })
  division: Relation<Division>;

  @ManyToOne(() => District)
  @JoinColumn({ name: 'districtId' })
  district: Relation<District>;

  @OneToMany(() => DoctorPatient, (link) => link.patient)
  doctorPatients: Relation<DoctorPatient[]>;

  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  appointments: Relation<Appointment[]>;
}
