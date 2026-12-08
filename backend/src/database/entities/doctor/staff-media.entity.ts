import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { MediaKind, StaffMediaType } from '../../enums';
import { DoctorStaff } from './doctor-staff.entity';

/** A document of a staff member: national ID, certificates, anything else. */
@Entity('staff_media')
@Index(['staffId', 'type'])
export class StaffMedia extends AppBaseEntity {
  @Column()
  staffId: number;

  @ManyToOne(() => DoctorStaff, (staff) => staff.media)
  @JoinColumn({ name: 'staffId' })
  staff: Relation<DoctorStaff>;

  @Column({ type: 'enum', enum: StaffMediaType })
  type: StaffMediaType;

  @Column({ type: 'enum', enum: MediaKind })
  mediaType: MediaKind;

  /** Private file: the API hands out short-lived links, not the URL. */
  @Column({ type: 'varchar', length: 512 })
  mediaPath: string;

  @Column({ type: 'varchar', length: 1024 })
  mediaUrl: string;

  /** The name it had when uploaded, to show in lists. */
  @Column({ type: 'varchar', length: 255, nullable: true })
  fileName: string | null;
}
