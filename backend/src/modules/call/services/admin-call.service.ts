import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { In } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import {
  CallEndReason,
  CallEventType,
  CallStatus,
  ActorType,
} from '../../../database/enums';
import type { AuthActor } from '../../auth/types/auth-actor';
import { AuditService } from '../../shared/audit/audit.service';
import { paginated, Paginated } from '../../shared/dto/paginated';
import { escapeLike } from '../../shared/utils/like';
import {
  AdminCallItemDto,
  AdminCallListQueryDto,
  CallOverviewDto,
} from '../dtos/admin-call.dto';
import { CallService, toSessionDto } from './call.service';

const LIVE = [CallStatus.RINGING, CallStatus.ANSWERED];
const dayStart = (date: string, endOfDay = false) =>
  new Date(`${date}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}+06:00`);

/** All the calls of the clinic, for the admin: what is live and how they went. */
@Injectable()
export class AdminCallService {
  constructor(
    private readonly db: DatabaseService,
    private readonly calls: CallService,
    private readonly audit: AuditService,
  ) {}

  async list(
    query: AdminCallListQueryDto,
  ): Promise<Paginated<AdminCallItemDto>> {
    await this.calls.expireStale({});
    const { page, limit, status, kind, doctorId, from, to, search } = query;
    const qb = this.db.callSessionRepository
      .createQueryBuilder('c')
      .innerJoin('doctor', 'd', 'd.id = c.doctorId')
      .innerJoin('patient', 'p', 'p.id = c.patientId')
      .addSelect(['d.name', 'p.name']);
    if (status) qb.andWhere('c.status = :status', { status });
    if (kind) qb.andWhere('c.kind = :kind', { kind });
    if (doctorId) qb.andWhere('c.doctorId = :doctorId', { doctorId });
    if (from) qb.andWhere('c.initiatedAt >= :from', { from: dayStart(from) });
    if (to) qb.andWhere('c.initiatedAt <= :to', { to: dayStart(to, true) });
    if (search) {
      qb.andWhere('(d.name ILIKE :q OR p.name ILIKE :q)', {
        q: `%${escapeLike(search)}%`,
      });
    }
    const total = await qb.getCount();
    const rows = await qb
      .orderBy('c.initiatedAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();
    const [doctors, patients] = await Promise.all([
      this.db.doctorRepository.find({
        where: { id: In([...new Set(rows.map((r) => r.doctorId))]) },
        select: { id: true, name: true },
      }),
      this.db.patientRepository.find({
        where: { id: In([...new Set(rows.map((r) => r.patientId))]) },
        select: { id: true, name: true },
      }),
    ]);
    const doctorName = new Map(doctors.map((d) => [d.id, d.name]));
    const patientName = new Map(patients.map((p) => [p.id, p.name]));
    return paginated(
      rows.map((r) => ({
        ...toSessionDto(r),
        doctorId: r.doctorId,
        doctorName: doctorName.get(r.doctorId) ?? '',
        patientId: r.patientId,
        patientName: patientName.get(r.patientId) ?? '',
      })),
      total,
      page,
      limit,
    );
  }

  /** Counts for the top of the page. "Today" is the clinic's day (Bangladesh). */
  async overview(): Promise<CallOverviewDto> {
    await this.calls.expireStale({});
    const repo = this.db.callSessionRepository;
    const date = new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);
    const since = dayStart(date);
    const [live, todays] = await Promise.all([
      repo.count({ where: { status: In(LIVE) } }),
      repo
        .createQueryBuilder('c')
        .where('c.initiatedAt >= :since', { since })
        .select('c.status', 'status')
        .addSelect('COUNT(*)', 'n')
        .addSelect('COALESCE(SUM(c.durationSeconds), 0)', 'seconds')
        .groupBy('c.status')
        .getRawMany<{ status: CallStatus; n: string; seconds: string }>(),
    ]);
    const n = (...s: CallStatus[]) =>
      todays
        .filter((t) => s.includes(t.status))
        .reduce((sum, t) => sum + Number(t.n), 0);
    const today = todays.reduce((sum, t) => sum + Number(t.n), 0);
    const answeredToday = n(CallStatus.ANSWERED, CallStatus.ENDED);
    return {
      live,
      today,
      answeredToday,
      missedToday: n(CallStatus.MISSED),
      otherToday: n(
        CallStatus.REJECTED,
        CallStatus.CANCELLED,
        CallStatus.FAILED,
      ),
      talkSecondsToday: todays.reduce((sum, t) => sum + Number(t.seconds), 0),
      answerRate: today ? Math.round((answeredToday / today) * 100) : null,
    };
  }

  /** Ends a call that is stuck (ringing or answered) when nobody can hang it up. */
  async forceEnd(id: number, actor: AuthActor): Promise<AdminCallItemDto> {
    const session = await this.db.callSessionRepository.findOne({
      where: { id },
    });
    if (!session) throw new NotFoundException('Call not found');
    if (!LIVE.includes(session.status)) {
      throw new ConflictException('This call is already over');
    }
    const answered = session.status === CallStatus.ANSWERED;
    const done = await this.calls.finish(session, {
      status: answered ? CallStatus.ENDED : CallStatus.CANCELLED,
      event: answered ? CallEventType.ENDED : CallEventType.CANCELLED,
      reason: CallEndReason.ADMIN_ENDED,
      by: ActorType.ADMIN,
      actor,
    });
    await this.audit.log(actor, {
      action: 'call.admin_end',
      entityType: 'call_session',
      entityId: id,
      changes: { appointmentId: session.appointmentId, was: session.status },
    });
    const [doctor, patient] = await Promise.all([
      this.db.doctorRepository.findOne({
        where: { id: done.doctorId },
        select: { id: true, name: true },
      }),
      this.db.patientRepository.findOne({
        where: { id: done.patientId },
        select: { id: true, name: true },
      }),
    ]);
    return {
      ...toSessionDto(done),
      doctorId: done.doctorId,
      doctorName: doctor?.name ?? '',
      patientId: done.patientId,
      patientName: patient?.name ?? '',
    };
  }
}
