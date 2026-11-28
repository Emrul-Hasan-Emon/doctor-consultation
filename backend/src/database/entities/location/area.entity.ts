import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';
import { District } from './district.entity';
import { Division } from './division.entity';

@Entity('area')
export class Area extends AppBaseEntity {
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
}
