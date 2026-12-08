import { Injectable, NotFoundException } from '@nestjs/common';
import { In } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import {
  ActorType,
  CallEndReason,
  CallEventType,
  CallStatus,
} from '../../../database/enums';
import type { CallLogDto, CallSummaryDto } from '../dtos/call.dto';
import type { ProviderEvent } from '../providers/call-provider';
import { CallService, toSessionDto } from './call.service';

const typeOf = (identity: string | null) =>
  identity?.startsWith('patient-')
    ? ActorType.PATIENT
    : identity?.startsWith('doctor-')
      ? ActorType.DOCTOR
      : null;

/** The history of the calls of an appointment, and what the provider reports. */
@Injectable()
export class CallLogService {
  constructor(
    private readonly db: DatabaseService,
    private readonly calls: CallService,
  ) {}

  /** Every attempt with its timeline, and the totals. doctorId limits it to one doctor. */
  async forAppointment(
    appointmentId: number,
    doctorId?: number,
  ): Promise<CallLogDto> {
    const appointment = await this.db.appointmentRepository.findOne({
      where: { id: appointmentId, ...(doctorId ? { doctorId } : {}) },
      select: { id: true },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');

    await this.calls.expireStale({ appointmentId });
    const sessions = await this.db.callSessionRepository.find({
      where: { appointmentId },
      order: { initiatedAt: 'ASC' },
    });
    const events = sessions.length
      ? await this.db.callEventRepository.find({
          where: { callSessionId: In(sessions.map((s) => s.id)) },
          // In the order they were logged: the provider's times are whole seconds.
          order: { id: 'ASC' },
        })
      : [];

    const count = (status: CallStatus) =>
      sessions.filter((s) => s.status === status).length;
    const summary: CallSummaryDto = {
      attempts: sessions.length,
      answered: sessions.filter((s) => s.answeredAt).length,
      rejected: count(CallStatus.REJECTED),
      missed: count(CallStatus.MISSED),
      cancelled: count(CallStatus.CANCELLED),
      totalSeconds: sessions.reduce((sum, s) => sum + s.durationSeconds, 0),
    };
    return {
      summary,
      calls: sessions.map((s) => ({
        ...toSessionDto(s),
        events: events
          .filter((e) => e.callSessionId === s.id)
          .map((e) => ({
            type: e.type,
            occurredAt: e.occurredAt,
            identity: e.identity,
            actorType: e.actorType,
          })),
      })),
    };
  }

  /**
   * What the provider saw. It is the safety net for the apps: a call whose
   * app crashed or lost its connection still gets an end and a duration.
   */
  async onProviderEvent(event: ProviderEvent): Promise<void> {
    if (event.type === 'other' || !event.room) return;
    const session = await this.db.callSessionRepository.findOne({
      where: { room: event.room },
    });
    if (!session) return;

    const types = {
      participant_joined: CallEventType.PARTICIPANT_JOINED,
      participant_left: CallEventType.PARTICIPANT_LEFT,
      room_finished: CallEventType.ROOM_FINISHED,
    } as const;
    await this.calls.log(
      session,
      types[event.type],
      typeOf(event.identity),
      undefined,
      { provider: event.name },
      event.at,
      event.identity ?? undefined,
    );

    if (session.status !== CallStatus.ANSWERED) return;
    const over =
      event.type === 'room_finished' ||
      (event.type === 'participant_left' &&
        (await this.nobodyLeft(session.id)));
    if (over) {
      await this.calls.finish(
        session,
        {
          status: CallStatus.ENDED,
          event: CallEventType.ENDED,
          reason: CallEndReason.DISCONNECTED,
          by: null,
        },
        event.at,
      );
    }
  }

  /**
   * True when everyone who came into the answered call has left. A call
   * nobody has joined since it was answered is not over: the patient may
   * still be connecting. Events are read in the order they arrived, because
   * the provider's own times are whole seconds.
   */
  private async nobodyLeft(sessionId: number): Promise<boolean> {
    const rows = await this.db.callEventRepository.find({
      where: {
        callSessionId: sessionId,
        type: In([
          CallEventType.ANSWERED,
          CallEventType.PARTICIPANT_JOINED,
          CallEventType.PARTICIPANT_LEFT,
        ]),
      },
      order: { id: 'ASC' },
    });
    const inRoom = new Map<string, number>();
    let answered = false;
    let joinedSinceAnswer = false;
    for (const r of rows) {
      const who = r.identity ?? '';
      const now = inRoom.get(who) ?? 0;
      if (r.type === CallEventType.ANSWERED) answered = true;
      else if (r.type === CallEventType.PARTICIPANT_JOINED) {
        inRoom.set(who, now + 1);
        if (answered) joinedSinceAnswer = true;
      } else {
        inRoom.set(who, Math.max(0, now - 1));
      }
    }
    const present = [...inRoom.values()].reduce((a, b) => a + b, 0);
    return joinedSinceAnswer && present === 0;
  }
}
