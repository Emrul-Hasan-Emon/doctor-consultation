import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { In, LessThan } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { CallSession } from '../../../database/entities';
import {
  ActorType,
  AppointmentStatus,
  CallEndReason,
  CallEventType,
  CallKind,
  CallStatus,
  ChamberType,
} from '../../../database/enums';
import type { AuthActor } from '../../auth/types/auth-actor';
import type {
  CallJoinDto,
  CallSessionDto,
  IncomingCallDto,
} from '../dtos/call.dto';
import { CALL_PROVIDER } from '../providers/call-provider';
import type { CallProvider } from '../providers/call-provider';

const LIVE = [CallStatus.RINGING, CallStatus.ANSWERED];
const DEFAULT_RING_SECONDS = 45;

export const toSessionDto = (s: CallSession): CallSessionDto => ({
  id: s.id,
  appointmentId: s.appointmentId,
  kind: s.kind,
  status: s.status,
  initiatedAt: s.initiatedAt,
  ringingUntil: s.ringingUntil,
  answeredAt: s.answeredAt,
  endedAt: s.endedAt,
  endReason: s.endReason,
  durationSeconds: s.durationSeconds,
});

/** The person behind a provider identity, for the log. */
export const identityOf = (type: ActorType, id: number) =>
  `${type === ActorType.PATIENT ? 'patient' : 'doctor'}-${id}`;

/**
 * The life of one call: the doctor rings, the patient answers or rejects, and
 * either hangs up. Every step is a CallEvent and a column of the CallSession.
 */
@Injectable()
export class CallService {
  private readonly ringSeconds: number;

  constructor(
    private readonly db: DatabaseService,
    @Inject(CALL_PROVIDER) private readonly provider: CallProvider,
    config: ConfigService,
  ) {
    const configured = Number(config.get('CALL_RING_SECONDS'));
    this.ringSeconds = configured > 0 ? configured : DEFAULT_RING_SECONDS;
  }

  /** The doctor calls the patient of an online consultation that is on. */
  async start(
    actor: AuthActor,
    appointmentId: number,
    kind: CallKind,
  ): Promise<CallJoinDto> {
    this.requireProvider();
    const appointment = await this.db.appointmentRepository.findOne({
      where: { id: appointmentId, doctorId: actor.profileId },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');
    const chamber = await this.db.chamberRepository.findOne({
      where: { id: appointment.chamberId },
    });
    if (chamber?.chamberType !== ChamberType.ONLINE) {
      throw new BadRequestException(
        'Only an online consultation can be called',
      );
    }
    if (appointment.status !== AppointmentStatus.IN_PROGRESS) {
      throw new BadRequestException(
        'Start the consultation before calling the patient',
      );
    }

    await this.expireStale({ appointmentId });
    const live = await this.db.callSessionRepository.findOne({
      where: { appointmentId, status: In(LIVE) },
    });
    if (live) {
      throw new ConflictException(
        live.status === CallStatus.RINGING
          ? 'The patient is already being called'
          : 'A call is already on',
      );
    }

    const now = new Date();
    const session = await this.db.callSessionRepository.save(
      this.db.callSessionRepository.create({
        appointmentId,
        doctorId: appointment.doctorId,
        patientId: appointment.patientId,
        kind,
        status: CallStatus.RINGING,
        room: `appt${appointmentId}-${randomBytes(6).toString('hex')}`,
        initiatedByType: ActorType.DOCTOR,
        initiatedById: actor.profileId,
        initiatedAt: now,
        ringingUntil: new Date(now.getTime() + this.ringSeconds * 1000),
      }),
    );
    await this.log(session, CallEventType.INITIATED, ActorType.DOCTOR, actor, {
      kind,
    });
    return this.grant(session, ActorType.DOCTOR, actor);
  }

  /** The doctor hangs up before the patient answered. */
  async cancel(actor: AuthActor, id: number): Promise<CallSessionDto> {
    const session = await this.mine(id, ActorType.DOCTOR, actor);
    await this.expireStale({ appointmentId: session.appointmentId });
    const fresh = await this.reload(session);
    if (fresh.status === CallStatus.ANSWERED) {
      return this.end(actor, ActorType.DOCTOR, id);
    }
    if (fresh.status !== CallStatus.RINGING) return toSessionDto(fresh);
    return toSessionDto(
      await this.finish(fresh, {
        status: CallStatus.CANCELLED,
        event: CallEventType.CANCELLED,
        reason: CallEndReason.DOCTOR_CANCELLED,
        by: ActorType.DOCTOR,
        actor,
      }),
    );
  }

  /** The patient picks up. */
  async answer(actor: AuthActor, id: number): Promise<CallJoinDto> {
    this.requireProvider();
    const session = await this.mine(id, ActorType.PATIENT, actor);
    await this.expireStale({ appointmentId: session.appointmentId });
    const fresh = await this.reload(session);
    this.requireRinging(fresh);

    const now = new Date();
    fresh.status = CallStatus.ANSWERED;
    fresh.answeredAt = now;
    await this.db.callSessionRepository.save(fresh);
    await this.log(fresh, CallEventType.ANSWERED, ActorType.PATIENT, actor);
    return this.grant(fresh, ActorType.PATIENT, actor);
  }

  /** The patient turns the call down. */
  async reject(actor: AuthActor, id: number): Promise<CallSessionDto> {
    const session = await this.mine(id, ActorType.PATIENT, actor);
    await this.expireStale({ appointmentId: session.appointmentId });
    const fresh = await this.reload(session);
    this.requireRinging(fresh);
    return toSessionDto(
      await this.finish(fresh, {
        status: CallStatus.REJECTED,
        event: CallEventType.REJECTED,
        reason: CallEndReason.PATIENT_REJECTED,
        by: ActorType.PATIENT,
        actor,
      }),
    );
  }

  /** Either side hangs up an answered call. Hanging up twice is harmless. */
  async end(
    actor: AuthActor,
    by: ActorType.DOCTOR | ActorType.PATIENT,
    id: number,
  ): Promise<CallSessionDto> {
    const session = await this.mine(id, by, actor);
    if (session.status === CallStatus.RINGING && by === ActorType.DOCTOR) {
      return this.cancel(actor, id);
    }
    if (session.status !== CallStatus.ANSWERED) return toSessionDto(session);
    return toSessionDto(
      await this.finish(session, {
        status: CallStatus.ENDED,
        event: CallEventType.ENDED,
        reason:
          by === ActorType.DOCTOR
            ? CallEndReason.DOCTOR_HANGUP
            : CallEndReason.PATIENT_HANGUP,
        by,
        actor,
      }),
    );
  }

  /** A fresh way into a call that is on, for someone whose connection broke. */
  async rejoin(
    actor: AuthActor,
    by: ActorType.DOCTOR | ActorType.PATIENT,
    id: number,
  ): Promise<CallJoinDto> {
    this.requireProvider();
    const session = await this.mine(id, by, actor);
    if (session.status !== CallStatus.ANSWERED) {
      throw new ConflictException('This call is not on');
    }
    return this.grant(session, by, actor);
  }

  /** Calls ringing for the patient right now. The app asks every few seconds. */
  async incoming(actor: AuthActor): Promise<IncomingCallDto[]> {
    await this.expireStale({ patientId: actor.profileId });
    const rows = await this.db.callSessionRepository.find({
      where: { patientId: actor.profileId, status: CallStatus.RINGING },
      order: { initiatedAt: 'DESC' },
    });
    if (!rows.length) return [];
    const doctors = await this.db.doctorRepository.find({
      where: { id: In([...new Set(rows.map((r) => r.doctorId))]) },
    });
    const names = new Map(doctors.map((d) => [d.id, d.name]));
    return rows.map((r) => ({
      ...toSessionDto(r),
      doctorName: names.get(r.doctorId) ?? 'Doctor',
    }));
  }

  /** Calls nobody answered in time become missed. Safe to call any time. */
  async expireStale(scope: {
    appointmentId?: number;
    patientId?: number;
  }): Promise<void> {
    const stale = await this.db.callSessionRepository.find({
      where: {
        status: CallStatus.RINGING,
        ringingUntil: LessThan(new Date()),
        ...scope,
      },
    });
    for (const session of stale) {
      await this.finish(
        session,
        {
          status: CallStatus.MISSED,
          event: CallEventType.MISSED,
          reason: CallEndReason.RING_TIMEOUT,
          by: null,
        },
        session.ringingUntil,
      );
    }
  }

  /**
   * Closes a call: the final status, who and why, and the talk time. The
   * update is conditional, so two hang-ups at once log only one.
   */
  async finish(
    session: CallSession,
    how: {
      status: CallStatus;
      event: CallEventType;
      reason: CallEndReason;
      by: ActorType | null;
      actor?: AuthActor;
    },
    at: Date = new Date(),
  ): Promise<CallSession> {
    const seconds = session.answeredAt
      ? Math.max(
          0,
          Math.round((at.getTime() - session.answeredAt.getTime()) / 1000),
        )
      : 0;
    const result = await this.db.callSessionRepository.update(
      { id: session.id, status: In(LIVE) },
      {
        status: how.status,
        endedAt: at,
        endedByType: how.by,
        endedById: how.actor?.profileId ?? null,
        endReason: how.reason,
        durationSeconds: seconds,
      },
    );
    const fresh = await this.reload(session);
    if (result.affected) {
      await this.log(
        fresh,
        how.event,
        how.by,
        how.actor,
        { reason: how.reason, durationSeconds: seconds },
        at,
      );
    }
    return fresh;
  }

  async log(
    session: CallSession,
    type: CallEventType,
    actorType: ActorType | null,
    actor?: AuthActor,
    detail?: Record<string, unknown>,
    at: Date = new Date(),
    identity?: string,
  ): Promise<void> {
    await this.db.callEventRepository.save(
      this.db.callEventRepository.create({
        callSessionId: session.id,
        appointmentId: session.appointmentId,
        type,
        actorType,
        actorId: actor?.profileId ?? null,
        identity:
          identity ??
          (actorType && actor ? identityOf(actorType, actor.profileId) : null),
        occurredAt: at,
        detail: detail ?? null,
      }),
    );
  }

  private async grant(
    session: CallSession,
    as: ActorType,
    actor: AuthActor,
  ): Promise<CallJoinDto> {
    const identity = identityOf(as, actor.profileId);
    const join = await this.provider.join({
      room: session.room,
      identity,
      name: actor.name ?? (as === ActorType.PATIENT ? 'Patient' : 'Doctor'),
      kind: session.kind,
    });
    await this.log(session, CallEventType.TOKEN_ISSUED, as, actor);
    return { session: toSessionDto(session), ...join };
  }

  /** A session of this caller, or not found: never says it belongs to another. */
  private async mine(
    id: number,
    as: ActorType.DOCTOR | ActorType.PATIENT,
    actor: AuthActor,
  ): Promise<CallSession> {
    const session = await this.db.callSessionRepository.findOne({
      where:
        as === ActorType.DOCTOR
          ? { id, doctorId: actor.profileId }
          : { id, patientId: actor.profileId },
    });
    if (!session) throw new NotFoundException('Call not found');
    return session;
  }

  private reload(session: CallSession) {
    return this.db.callSessionRepository.findOneByOrFail({ id: session.id });
  }

  private requireRinging(session: CallSession) {
    if (session.status === CallStatus.RINGING) return;
    const why: Partial<Record<CallStatus, string>> = {
      [CallStatus.MISSED]: 'This call was missed',
      [CallStatus.CANCELLED]:
        'The doctor ended the call before it was answered',
      [CallStatus.REJECTED]: 'This call was already turned down',
      [CallStatus.ANSWERED]: 'This call was already answered',
    };
    throw new ConflictException(why[session.status] ?? 'This call is over');
  }

  private requireProvider() {
    if (!this.provider.configured) {
      throw new ServiceUnavailableException(
        'Online calls are not set up on this server',
      );
    }
  }
}
