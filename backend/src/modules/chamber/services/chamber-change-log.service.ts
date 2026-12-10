import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import {
  Chamber,
  ChamberChangeLog,
  type ChamberFieldChange,
  Hospital,
  Area,
} from '../../../database/entities';
import {
  ActorType,
  ChamberChangeKind,
  VisitKind,
} from '../../../database/enums';
import type { AuthActor } from '../../auth/types/auth-actor';
import { paginated } from '../../shared/dto/paginated';
import { ChamberChangeLogPageDto } from '../dtos/chamber-change-log.dto';
import type { FeeRule } from '../utils/fee-plan';

/** Fields of a chamber whose changes are kept. */
const TRACKED = [
  'name',
  'nameBN',
  'hospitalId',
  'divisionId',
  'districtId',
  'address',
  'addressBN',
  'fee',
  'chargesReportFee',
  'reportSerialMode',
  'paymentMode',
  'description',
  'descriptionBN',
  'advanceBookingDays',
  'isActive',
] as const;

const PLACE_FIELDS = ['hospitalId', 'divisionId', 'districtId'] as const;
const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

interface ScheduleDay {
  weekday: number;
  isOff?: boolean;
  turns?: {
    startTime: string;
    endTime: string;
    maxPatients: number;
    slotDurationMinutes?: number;
    isActive?: boolean;
  }[];
}

/** The history of every change to a chamber. */
@Injectable()
export class ChamberChangeLogService {
  constructor(private readonly db: DatabaseService) {}

  /** What the weekly schedule says, one line per time frame. */
  describeSchedule(days: readonly ScheduleDay[]): string[] {
    const lines: string[] = [];
    [...days]
      .sort((a, b) => a.weekday - b.weekday)
      .forEach((d) => {
        if (d.isOff) return;
        (d.turns ?? [])
          .filter((t) => t.isActive !== false)
          .sort((a, b) => a.startTime.localeCompare(b.startTime))
          .forEach((t) =>
            lines.push(
              `${DAYS[d.weekday]} ${t.startTime.slice(0, 5)}-${t.endTime.slice(0, 5)}, ${t.maxPatients} patients${t.slotDurationMinutes ? `, ${t.slotDurationMinutes} min each` : ''}`,
            ),
          );
      });
    return lines;
  }

  describeFeeRules(rules: readonly FeeRule[]): string[] {
    return rules.map(
      (r) =>
        `${r.kind === VisitKind.REPORT ? 'Report show' : 'Consultation'} within ${r.withinValue} ${String(r.withinUnit).toLowerCase()}${r.withinValue === 1 ? '' : 's'}: ${r.fee}`,
    );
  }

  /** The fields that differ between a chamber and what it is being changed to. */
  async diff(
    manager: EntityManager,
    before: Chamber,
    after: Partial<Record<(typeof TRACKED)[number], unknown>>,
  ): Promise<ChamberFieldChange[]> {
    const changes: ChamberFieldChange[] = [];
    for (const field of TRACKED) {
      if (after[field] === undefined) continue;
      const from = before[field] ?? null;
      const to = after[field] ?? null;
      if (JSON.stringify(from) === JSON.stringify(to)) continue;
      changes.push({ field, from, to });
    }
    // Places read as names, not numbers.
    for (const change of changes) {
      if ((PLACE_FIELDS as readonly string[]).includes(change.field)) {
        change.from = await this.placeName(manager, change.field, change.from);
        change.to = await this.placeName(manager, change.field, change.to);
      }
    }
    return changes;
  }

  private async placeName(
    manager: EntityManager,
    field: string,
    id: unknown,
  ): Promise<unknown> {
    if (typeof id !== 'number') return null;
    const row =
      field === 'hospitalId'
        ? await manager.getRepository(Hospital).findOneBy({ id })
        : await manager.getRepository(Area).findOneBy({ id });
    return row?.name ?? `#${id}`;
  }

  /** Writes one entry. Pass the transaction manager so it commits with the change. */
  async record(
    manager: EntityManager,
    actor: AuthActor,
    chamber: Pick<Chamber, 'id' | 'doctorId'>,
    kind: ChamberChangeKind,
    changes: ChamberFieldChange[],
  ): Promise<void> {
    if (kind === ChamberChangeKind.UPDATED && !changes.length) return;
    const repo = manager.getRepository(ChamberChangeLog);
    await repo.save(
      repo.create({
        chamberId: chamber.id,
        doctorId: chamber.doctorId,
        kind,
        changes,
        ...(actor.name
          ? {
              createdBy: actor.profileId,
              creatorName: actor.name,
              creatorType: actor.type as unknown as ActorType,
            }
          : {}),
      }),
    );
  }

  /** Newest first. `doctorId` limits it to that doctor's chambers. */
  async list(
    chamberId: number,
    page: number,
    limit: number,
    doctorId?: number,
  ): Promise<ChamberChangeLogPageDto> {
    const [rows, total] = await this.db.chamberChangeLogRepository.findAndCount(
      {
        where: { chamberId, ...(doctorId ? { doctorId } : {}) },
        order: { id: 'DESC' },
        skip: (page - 1) * limit,
        take: limit,
      },
    );
    return paginated(
      rows.map((r) => ({
        id: r.id,
        chamberId: r.chamberId,
        kind: r.kind,
        changes: r.changes,
        changedAt: r.createdAt,
        changedById: r.createdBy,
        changedByName: r.creatorName,
        changedByType: r.creatorType,
      })),
      total,
      page,
      limit,
    );
  }
}
