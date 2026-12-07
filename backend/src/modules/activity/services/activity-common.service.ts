import { Injectable } from '@nestjs/common';
import { Brackets, SelectQueryBuilder } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { AuditLog } from '../../../database/entities';
import { escapeLike } from '../../shared/utils/like';
import { Paginated, paginated } from '../../shared/dto/paginated';
import { addDays } from '../../shared/utils/date';
import {
  ActivityArea,
  ActivityItemDto,
  ActivityListQueryDto,
} from '../dtos/activity.dto';
import { describeActivity } from '../utils/activity-labels';

/** Entity types of each group; the catalog is everything else. */
const AREA_TYPES: Record<Exclude<ActivityArea, 'catalog'>, string[]> = {
  appointments: ['Appointment'],
  sign_in: ['Account'],
  prescriptions: ['Diagnosis', 'PrescriptionTemplate'],
  people: ['Doctor', 'DoctorStaff', 'Patient'],
  clinic: ['Chamber', 'DoctorOffDate'],
};
const GROUPED = Object.values(AREA_TYPES).flat();

interface AppointmentRow {
  id: number;
  date: string;
  startTime: string;
  patientId: number;
  patientName: string | null;
  doctorId: number;
  doctorName: string | null;
}

/** Reads the audit log as a feed. Shared by the admin and doctor portals. */
@Injectable()
export class ActivityCommonService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * `scopeDoctorId` keeps only what concerns that doctor: their own actions,
   * their staff's, work done for them, and their appointments (whoever acted,
   * patients included).
   */
  async list(
    query: ActivityListQueryDto,
    scopeDoctorId: number | null,
  ): Promise<Paginated<ActivityItemDto>> {
    const { page, limit } = query;
    const qb = this.db.auditLogRepository.createQueryBuilder('al');
    this.filter(qb, query, scopeDoctorId);
    const [rows, total] = await qb
      .orderBy('al.createdAt', 'DESC')
      .addOrderBy('al.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    const appointments = await this.appointmentsOf(rows);
    return paginated(
      rows.map((row) => this.toItem(row, appointments)),
      total,
      page,
      limit,
    );
  }

  private filter(
    qb: SelectQueryBuilder<AuditLog>,
    query: ActivityListQueryDto,
    scopeDoctorId: number | null,
  ): void {
    const doctorId = scopeDoctorId ?? query.doctorId ?? null;
    if (doctorId !== null) {
      qb.andWhere(
        new Brackets((w) =>
          w
            .where('al.onBehalfOfDoctorId = :doctorId')
            .orWhere("al.actorType = 'DOCTOR' AND al.actorId = :doctorId")
            .orWhere(
              `al.actorType = 'DOCTOR_STAFF' AND al.actorId IN (SELECT s.id FROM doctor_staff s WHERE s."doctorId" = :doctorId)`,
            )
            .orWhere(
              `al.entityType = 'Appointment' AND al.entityId IN (SELECT a.id FROM appointment a WHERE a."doctorId" = :doctorId)`,
            ),
        ),
      ).setParameter('doctorId', doctorId);
    }
    if (query.area) {
      if (query.area === 'catalog') {
        qb.andWhere('al.entityType NOT IN (:...grouped)', {
          grouped: GROUPED,
        });
      } else {
        qb.andWhere('al.entityType IN (:...areaTypes)', {
          areaTypes: AREA_TYPES[query.area],
        });
      }
    }
    if (query.entityType) {
      qb.andWhere('LOWER(al.entityType) = LOWER(:entityType)', {
        entityType: query.entityType,
      });
    }
    if (query.entityId) {
      qb.andWhere('al.entityId = :entityId', { entityId: query.entityId });
    }
    if (query.action) {
      qb.andWhere('LOWER(al.action) = LOWER(:action)', {
        action: query.action,
      });
    }
    if (query.actorType) {
      qb.andWhere('al.actorType = :actorType', { actorType: query.actorType });
      if (query.actorId) {
        qb.andWhere('al.actorId = :actorId', { actorId: query.actorId });
      }
    }
    // Dates are Dhaka days; the clock there is UTC+6 all year.
    if (query.from) {
      qb.andWhere('al.createdAt >= :from', {
        from: new Date(`${query.from}T00:00:00+06:00`),
      });
    }
    if (query.to) {
      qb.andWhere('al.createdAt < :to', {
        to: new Date(`${addDays(query.to, 1)}T00:00:00+06:00`),
      });
    }
    const search = query.search?.trim();
    if (search) {
      const like = `%${escapeLike(search)}%`;
      qb.andWhere(
        new Brackets((w) =>
          w
            .where('al.creatorName ILIKE :like')
            .orWhere('al.action ILIKE :like')
            .orWhere('al.entityType ILIKE :like')
            .orWhere('CAST(al.changes AS text) ILIKE :like'),
        ),
      ).setParameter('like', like);
    }
  }

  /** Who and when of every appointment the page mentions. */
  private async appointmentsOf(
    rows: AuditLog[],
  ): Promise<Map<number, AppointmentRow>> {
    const ids = [
      ...new Set(
        rows
          .filter((r) => r.entityType === 'Appointment')
          .map((r) => r.entityId),
      ),
    ];
    if (!ids.length) return new Map();
    const found: AppointmentRow[] = await this.db.manager.query(
      `SELECT a.id, a."appointmentDate" AS date, a."slotStartTime" AS "startTime",
              p.id AS "patientId", p.name AS "patientName",
              d.id AS "doctorId", d.name AS "doctorName"
         FROM appointment a
         JOIN patient p ON p.id = a."patientId"
         JOIN doctor d ON d.id = a."doctorId"
        WHERE a.id = ANY($1)`,
      [ids],
    );
    return new Map(found.map((a) => [a.id, a]));
  }

  private toItem(
    row: AuditLog,
    appointments: Map<number, AppointmentRow>,
  ): ActivityItemDto {
    const text = describeActivity(row.action, row.changes);
    const appointment =
      row.entityType === 'Appointment'
        ? (appointments.get(row.entityId) ?? null)
        : null;
    return {
      id: row.id,
      at: row.createdAt,
      actor: {
        type: row.actorType,
        id: row.actorId,
        name: row.creatorName,
      },
      onBehalfOfDoctorId: row.onBehalfOfDoctorId,
      action: row.action,
      label: text.label,
      detail: text.detail,
      entityType: row.entityType,
      entityId: row.entityId,
      ip: row.ip,
      changes: row.changes,
      appointment,
    };
  }
}
