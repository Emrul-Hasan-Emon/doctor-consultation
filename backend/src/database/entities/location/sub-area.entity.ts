import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { Area } from './area.entity';
import { District } from './district.entity';
import { Division } from './division.entity';

@Entity('sub_area')
export class SubArea extends AppBaseEntity {
  @Column({ length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nameBN: string | null;

  @Column({ default: true })
  isActive: boolean;

  @Index()
  @Column()
  divisionId: number;

  @ManyToOne(() => Division)
  @JoinColumn({ name: 'divisionId' })
  division: Relation<Division>;

  @Index()
  @Column()
  districtId: number;

  @ManyToOne(() => District)
  @JoinColumn({ name: 'districtId' })
  district: Relation<District>;

  @Index()
  @Column()
  areaId: number;

  @ManyToOne(() => Area)
  @JoinColumn({ name: 'areaId' })
  area: Relation<Area>;
}
