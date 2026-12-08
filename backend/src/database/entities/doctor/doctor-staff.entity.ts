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
import { Doctor } from './doctor.entity';
import { StaffMedia } from './staff-media.entity';

@Entity('doctor_staff')
export class DoctorStaff extends AppBaseEntity {
  @Index({ unique: true })
  @Column()
  accountId: number;

  @OneToOne(() => UserAccount)
  @JoinColumn({ name: 'accountId' })
  account: Relation<UserAccount>;

  @Index()
  @Column()
  doctorId: number;

  @ManyToOne(() => Doctor, (doctor) => doctor.staff)
  @JoinColumn({ name: 'doctorId' })
  doctor: Relation<Doctor>;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nameBN: string | null;

  @Column({ default: true })
  isActive: boolean;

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

  @OneToMany(() => StaffMedia, (media) => media.staff)
  media: Relation<StaffMedia[]>;
}
