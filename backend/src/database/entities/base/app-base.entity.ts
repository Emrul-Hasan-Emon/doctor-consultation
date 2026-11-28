import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ActorType } from '../../enums';

/**
 * Base of every entity. The audit columns are filled automatically by
 * AuditFieldsSubscriber from the authenticated caller; they stay null for
 * seeds and system jobs. `createdBy` / `updatedBy` hold the actor's profile id
 * (Doctor.id, AdminUser.id, ...) which table depends on `creatorType` /
 * `updaterType`, so they are not foreign keys.
 *
 * `deletedAt` only has an effect when a row is soft-deleted. Tables that are
 * soft-deleted must not carry a plain UNIQUE column (the deleted row would
 * block reuse): use a partial unique index `WHERE "deletedAt" IS NULL`.
 */
export abstract class AppBaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamptz' })
  deletedAt: Date | null;

  @Column({ type: 'int', nullable: true })
  createdBy: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  creatorName: string | null;

  @Column({ type: 'enum', enum: ActorType, nullable: true })
  creatorType: ActorType | null;

  @Column({ type: 'int', nullable: true })
  updatedBy: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  updaterName: string | null;

  @Column({ type: 'enum', enum: ActorType, nullable: true })
  updaterType: ActorType | null;
}
