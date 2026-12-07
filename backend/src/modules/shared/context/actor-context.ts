import { AsyncLocalStorage } from 'node:async_hooks';
import { ActorType } from '../../../database/enums';

/** Who is making the current request. Read by AuditFieldsSubscriber. */
export interface ActorSnapshot {
  id: number;
  name: string | null;
  type: ActorType;
  /** Where the request came from. */
  ip?: string | null;
}

export const actorContext = new AsyncLocalStorage<ActorSnapshot>();
