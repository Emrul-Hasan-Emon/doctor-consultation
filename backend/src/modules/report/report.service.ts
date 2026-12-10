import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { AppointmentStatus } from '../../database/enums';
import { AdminActivityService } from '../activity/services/admin-activity.service';
import { ActivityListQueryDto } from '../activity/dtos/activity.dto';
import { AppointmentListQueryDto } from '../appointment/dtos/appointment-query.dto';
import { AdminAppointmentService } from '../appointment/services/admin-appointment.service';
import { DoctorListQueryDto } from '../doctor/dtos/admin-doctor.dto';
import { AdminDoctorService } from '../doctor/services/admin-doctor.service';
import { PatientListQueryDto } from '../patient/dtos/admin-patient.dto';
import { AdminPatientService } from '../patient/services/admin-patient.service';
import type { Paginated } from '../shared/dto/paginated';
import { toCsv } from '../shared/utils/csv';
import type {
  AppointmentSummaryReportDto,
  SummaryByDayDto,
  SummaryByDoctorDto,
  SummaryQueryDto,
} from './report.dto';

const PAGE = 100;
/** A file bigger than this is a sign to narrow the filters, not to wait longer. */
export const EXPORT_LIMIT = 20_000;
const MAX_DAYS = 366;

/** Fixed columns of a file, and where each value comes from. */
interface Sheet<T> {
  columns: [string, (row: T) => unknown][];
}

const names = (list: { name: string }[] | undefined) =>
  (list ?? []).map((x) => x.name).join('; ');

@Injectable()
export class ReportService {
  constructor(
    private readonly db: DatabaseService,
    private readonly appointments: AdminAppointmentService,
    private readonly patients: AdminPatientService,
    private readonly doctors: AdminDoctorService,
    private readonly activity: AdminActivityService,
  ) {}

  /** Every row the filters match, a page at a time, up to the limit. */
  private async collect<Q extends { page: number; limit: number }, T>(
    query: Q,
    list: (q: Q) => Promise<Paginated<T>> | Paginated<T>,
  ): Promise<T[]> {
    const rows: T[] = [];
    for (let page = 1; ; page++) {
      const result = await list({ ...query, page, limit: PAGE });
      rows.push(...result.items);
      if (page >= result.meta.totalPages) break;
      if (rows.length >= EXPORT_LIMIT) {
        throw new BadRequestException(
          `More than ${EXPORT_LIMIT} rows: narrow the filters, for example by date`,
        );
      }
    }
    return rows;
  }

  private write<T>(sheet: Sheet<T>, rows: T[]): string {
    return toCsv(
      sheet.columns.map(([title]) => title),
      rows.map((r) => sheet.columns.map(([, get]) => get(r))),
    );
  }

  async appointmentsCsv(query: AppointmentListQueryDto) {
    const rows = await this.collect(query, (q) => this.appointments.list(q));
    return this.write(
      {
        columns: [
          ['Id', (a) => a.id],
          ['Date', (a) => a.appointmentDate],
          ['Slot', (a) => a.slotNumber],
          ['Start', (a) => a.slotStartTime.slice(0, 5)],
          ['End', (a) => a.slotEndTime.slice(0, 5)],
          ['Status', (a) => a.status],
          ['Category', (a) => a.category],
          ['Visit', (a) => a.visitKind],
          ['Fee', (a) => a.fee],
          ['Payment', (a) => a.paymentStatus],
          ['Doctor', (a) => a.doctor.name],
          ['Patient', (a) => a.patient.name],
          ['Patient mobile', (a) => a.patient.mobile],
          ['Chamber', (a) => a.chamber.name],
          ['Chamber type', (a) => a.chamber.chamberType],
          [
            'Booked by',
            (a) => `${a.bookedByType} ${a.bookedByName ?? ''}`.trim(),
          ],
          ['Arrived at', (a) => a.arrivedAt],
          ['Created at', (a) => a.createdAt],
        ],
      },
      rows,
    );
  }

  async patientsCsv(query: PatientListQueryDto) {
    const rows = await this.collect(query, (q) => this.patients.list(q));
    return this.write(
      {
        columns: [
          ['Id', (p) => p.id],
          ['Name', (p) => p.name],
          ['Name (Bangla)', (p) => p.nameBN],
          ['Mobile', (p) => p.mobile],
          ['Division', (p) => p.division?.name],
          ['District', (p) => p.district?.name],
          ['Address', (p) => p.address],
          ['Active', (p) => (p.isActive ? 'Yes' : 'No')],
          ['Doctors', (p) => names(p.doctors)],
          ['Registered', (p) => p.createdAt],
        ],
      },
      rows,
    );
  }

  async doctorsCsv(query: DoctorListQueryDto) {
    const rows = await this.collect(query, (q) => this.doctors.list(q));
    return this.write(
      {
        columns: [
          ['Id', (d) => d.id],
          ['Name', (d) => d.name],
          ['Name (Bangla)', (d) => d.nameBN],
          ['Mobile', (d) => d.mobile],
          ['Email', (d) => d.email],
          ['Status', (d) => d.status],
          ['Active', (d) => (d.isActive ? 'Yes' : 'No')],
          ['Specialities', (d) => names(d.specialities)],
          ['Degrees', (d) => names(d.degrees)],
          ['BMDC code', (d) => d.bmdcCode],
          ['Fee', (d) => d.fee],
          ['Follow-up fee', (d) => d.followupFee],
          ['Chambers', (d) => d.chamberCount],
          ['Patients', (d) => d.patientCount],
          ['Joined', (d) => d.createdAt],
        ],
      },
      rows,
    );
  }

  async activityCsv(query: ActivityListQueryDto) {
    const rows = await this.collect(query, (q) => this.activity.list(q));
    return this.write(
      {
        columns: [
          ['When', (a) => a.at],
          ['Who', (a) => a.actor?.name],
          ['Role', (a) => a.actor?.type],
          ['What', (a) => a.label],
          ['Action', (a) => a.action],
          ['Record', (a) => `${a.entityType} ${a.entityId}`],
          ['Detail', (a) => a.detail],
          ['Address', (a) => a.ip],
        ],
      },
      rows,
    );
  }

  /** Counts and fees of the visits in a date range, per doctor and per day. */
  async appointmentSummary(
    query: SummaryQueryDto,
  ): Promise<AppointmentSummaryReportDto> {
    const { from, to, doctorId } = query;
    const days =
      (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
        864e5 +
      1;
    if (!(days >= 1)) throw new BadRequestException('"to" is before "from"');
    if (days > MAX_DAYS)
      throw new BadRequestException(`Choose at most ${MAX_DAYS} days`);

    const rows = await this.db.appointmentRepository
      .createQueryBuilder('a')
      .select('a.doctorId', 'doctorId')
      .addSelect(`to_char(a."appointmentDate", 'YYYY-MM-DD')`, 'date')
      .addSelect('a.status', 'status')
      .addSelect('COUNT(*)', 'n')
      .addSelect('COALESCE(SUM(a.fee), 0)', 'fees')
      .where('a.appointmentDate BETWEEN :from AND :to', { from, to })
      .andWhere(doctorId ? 'a.doctorId = :doctorId' : '1=1', { doctorId })
      .groupBy('a.doctorId')
      .addGroupBy('a.appointmentDate')
      .addGroupBy('a.status')
      .getRawMany<{
        doctorId: number;
        date: string;
        status: AppointmentStatus;
        n: string;
        fees: string;
      }>();

    const empty = () => ({
      total: 0,
      completed: 0,
      cancelled: 0,
      noShow: 0,
      open: 0,
      fees: 0,
    });
    const add = (c: ReturnType<typeof empty>, r: (typeof rows)[number]) => {
      const n = Number(r.n);
      c.total += n;
      if (r.status === AppointmentStatus.COMPLETED) {
        c.completed += n;
        c.fees += Number(r.fees);
      } else if (r.status === AppointmentStatus.CANCELLED) c.cancelled += n;
      else if (r.status === AppointmentStatus.NO_SHOW) c.noShow += n;
      else c.open += n;
    };

    const totals = empty();
    const doctors = new Map<number, ReturnType<typeof empty>>();
    const byDate = new Map<string, ReturnType<typeof empty>>();
    for (const r of rows) {
      add(totals, r);
      add(
        doctors.get(r.doctorId) ??
          doctors.set(r.doctorId, empty()).get(r.doctorId)!,
        r,
      );
      add(byDate.get(r.date) ?? byDate.set(r.date, empty()).get(r.date)!, r);
    }
    const found = doctors.size
      ? await this.db.doctorRepository
          .createQueryBuilder('d')
          .select(['d.id', 'd.name'])
          .where('d.id IN (:...ids)', { ids: [...doctors.keys()] })
          .getMany()
      : [];
    const nameOf = new Map(found.map((d) => [d.id, d.name]));

    const byDoctor: SummaryByDoctorDto[] = [...doctors]
      .map(([id, c]) => ({
        doctorId: id,
        doctorName: nameOf.get(id) ?? `Doctor ${id}`,
        ...c,
      }))
      .sort((a, b) => b.total - a.total);
    const byDay: SummaryByDayDto[] = [...byDate]
      .map(([date, c]) => ({ date, ...c }))
      .sort((a, b) => a.date.localeCompare(b.date));
    return { from, to, totals, byDoctor, byDay };
  }

  async summaryCsv(query: SummaryQueryDto) {
    const report = await this.appointmentSummary(query);
    return toCsv(
      ['Doctor', 'Total', 'Completed', 'Cancelled', 'No-show', 'Open', 'Fees'],
      report.byDoctor.map((d) => [
        d.doctorName,
        d.total,
        d.completed,
        d.cancelled,
        d.noShow,
        d.open,
        d.fees,
      ]),
    );
  }
}
