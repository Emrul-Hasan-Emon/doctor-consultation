import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { ActorType } from '../../../database/enums';
import { AuditLog } from '../../../database/entities';
import { AuthActor } from '../../auth/types/auth-actor';
import { actorContext } from '../context/actor-context';

export interface AuditEntry {
  action: string;
  entityType: string;
  entityId: number;
  changes?: Record<string, unknown> | null;
  /** Set when the actor acts for a doctor (admin or staff). */
  onBehalfOfDoctorId?: number | null;
  /** Overrides the address of the current request, for sign in and out. */
  ip?: string | null;
}

@Injectable()
export class AuditService {
  constructor(private readonly db: DatabaseService) {}

  /** Pass the transaction manager so the log commits or rolls back with the change. */
  async log(
    actor: AuthActor,
    entry: AuditEntry,
    manager?: EntityManager,
  ): Promise<void> {
    const repo = manager
      ? manager.getRepository(AuditLog)
      : this.db.auditLogRepository;
    // A name given here is the one kept; without one the request's actor fills
    // it in (see AuditFieldsSubscriber).
    const named = actor.name
      ? {
          createdBy: actor.profileId,
          creatorName: actor.name,
          creatorType: actor.type as unknown as ActorType,
        }
      : {};
    await repo.save(
      repo.create({
        ...named,
        actorType: actor.type as unknown as ActorType,
        actorId: actor.profileId,
        onBehalfOfDoctorId: entry.onBehalfOfDoctorId ?? null,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        changes: entry.changes ?? null,
        ip: entry.ip ?? actorContext.getStore()?.ip ?? null,
      }),
    );
  }
}
