import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
} from 'typeorm';
import { actorContext } from '../../modules/shared/context/actor-context';
import { AppBaseEntity } from '../entities/base/app-base.entity';

/**
 * Fills createdBy/creatorName/creatorType and updatedBy/updaterName/updaterType
 * on every AppBaseEntity from the request's actor (see ActorContextInterceptor).
 * Outside a request (seeds, scripts) nothing is set. Values set explicitly by
 * the caller on insert are kept.
 */
@EventSubscriber()
export class AuditFieldsSubscriber implements EntitySubscriberInterface {
  beforeInsert(event: InsertEvent<unknown>): void {
    const actor = actorContext.getStore();
    const entity = event.entity as Partial<AppBaseEntity> | undefined;
    if (
      !actor ||
      !entity ||
      !event.metadata.hasColumnWithPropertyPath('creatorType')
    )
      return;
    if (entity.createdBy == null) {
      entity.createdBy = actor.id;
      entity.creatorName = actor.name;
      entity.creatorType = actor.type;
    }
  }

  beforeUpdate(event: UpdateEvent<unknown>): void {
    const actor = actorContext.getStore();
    const entity = event.entity as Partial<AppBaseEntity> | undefined;
    if (
      !actor ||
      !entity ||
      !event.metadata.hasColumnWithPropertyPath('updaterType')
    )
      return;
    entity.updatedBy = actor.id;
    entity.updaterName = actor.name;
    entity.updaterType = actor.type;
  }
}
