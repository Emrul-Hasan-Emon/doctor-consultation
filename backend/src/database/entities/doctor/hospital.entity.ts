import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { Chamber } from '../chamber/chamber.entity';
import { Area } from '../location/area.entity';
import { District } from '../location/district.entity';
import { Division } from '../location/division.entity';
import { SubArea } from '../location/sub-area.entity';

@Entity('hospital')
export class Hospital extends AppBaseEntity {
  @Column({ length: 255, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nameBN: string | null;

  /** Logo: storage key and public URL. */
  @Column({ type: 'varchar', length: 512, nullable: true })
  imagePath: string | null;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  imageUrl: string | null;

  @Column({ type: 'text', nullable: true })
  address: string | null;

  @Column({ type: 'text', nullable: true })
  addressBN: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'text', nullable: true })
  descriptionBN: string | null;

  @Column({ default: true })
  isActive: boolean;

  @Column()
  divisionId: number;

  @Column()
  districtId: number;

  @Column({ type: 'int', nullable: true })
  areaId: number | null;

  @Column({ type: 'int', nullable: true })
  subAreaId: number | null;

  @ManyToOne(() => Division)
  @JoinColumn({ name: 'divisionId' })
  division: Relation<Division>;

  @ManyToOne(() => District)
  @JoinColumn({ name: 'districtId' })
  district: Relation<District>;

  @ManyToOne(() => Area, { nullable: true })
  @JoinColumn({ name: 'areaId' })
  area: Relation<Area | null>;

  @ManyToOne(() => SubArea, { nullable: true })
  @JoinColumn({ name: 'subAreaId' })
  subArea: Relation<SubArea | null>;

  @OneToMany(() => Chamber, (chamber) => chamber.hospital)
  chambers: Relation<Chamber[]>;
}
