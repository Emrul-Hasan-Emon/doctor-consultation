import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable } from 'rxjs';
import { actorContext } from '../../shared/context/actor-context';
import { ActorType } from '../../../database/enums';
import { AuthActor } from '../types/auth-actor';

/**
 * Runs the handler inside the caller's actor context so the audit columns on
 * AppBaseEntity are filled automatically. Registered globally; a no-op for
 * public routes (no actor).
 */
@Injectable()
export class ActorContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { actor?: AuthActor }>();
    const actor = request.actor;
    if (!actor) return next.handle();
    return new Observable((subscriber) =>
      actorContext.run(
        {
          id: actor.profileId,
          name: actor.name,
          type: actor.type as unknown as ActorType,
          ip: request.ip ?? null,
        },
        () => next.handle().subscribe(subscriber),
      ),
    );
  }
}
