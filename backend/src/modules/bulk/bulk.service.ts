import { Injectable, NotFoundException } from '@nestjs/common';
import { In } from 'typeorm';
import { DatabaseService } from '../../database/database.service';
import { AppointmentStatus } from '../../database/enums';
import { AdminAppointmentService } from '../appointment/services/admin-appointment.service';
import type { AuthActor } from '../auth/types/auth-actor';
import { AuditService } from '../shared/audit/audit.service';
import { AdminDoctorService } from '../doctor/services/admin-doctor.service';
import { AdminPatientService } from '../patient/services/admin-patient.service';
import type {
  BulkCancelDto,
  BulkCancelResultDto,
  BulkSetActiveDto,
  BulkSetActiveResultDto,
} from './bulk.dto';

/** Not yet started: these can be cancelled in bulk. Visits in progress cannot. */
const CANCELLABLE = [
  AppointmentStatus.PENDING,
  AppointmentStatus.CONFIRMED,
  AppointmentStatus.ON_HOLD,
];

/** Work on many records at once, each going through the usual rules. */
@Injectable()
export class BulkService {
  constructor(
    private readonly db: DatabaseService,
    private readonly appointments: AdminAppointmentService,
    private readonly audit: AuditService,
    private readonly doctors: AdminDoctorService,
    private readonly patients: AdminPatientService,
  ) {}

  /**
   * Cancels a doctor's bookings of one day, for a day off or an emergency.
   * Each booking is cancelled the normal way, so payments are refunded and
   * the history is written; one that cannot be cancelled is reported, not hidden.
   */
  async cancelDay(
    dto: BulkCancelDto,
    actor: AuthActor,
  ): Promise<BulkCancelResultDto> {
    const doctor = await this.db.doctorRepository.findOne({
      where: { id: dto.doctorId },
      select: { id: true },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');

    const rows = await this.db.appointmentRepository.find({
      where: {
        doctorId: dto.doctorId,
        appointmentDate: dto.date,
        status: In(CANCELLABLE),
        ...(dto.chamberId ? { chamberId: dto.chamberId } : {}),
      },
      relations: { patient: { account: true }, chamber: true },
      order: { slotStartTime: 'ASC', id: 'ASC' },
    });
    const items = rows.map((a) => ({
      id: a.id,
      slotStartTime: a.slotStartTime.slice(0, 5),
      patientName: a.patient.name,
      patientMobile: a.patient.account?.mobile ?? '',
      chamberName: a.chamber.name ?? '',
      status: a.status,
    }));
    const dryRun = dto.dryRun === true;
    const result: BulkCancelResultDto = {
      dryRun,
      matched: items.length,
      cancelled: 0,
      items,
      failed: [],
    };
    if (dryRun) return result;

    for (const item of items) {
      try {
        await this.appointments.cancel(actor, item.id, {
          reason: dto.reason || 'The doctor is not available on this day',
        });
        result.cancelled++;
      } catch (e) {
        result.failed.push({
          id: item.id,
          message: e instanceof Error ? e.message : 'Could not cancel',
        });
      }
    }
    await this.audit.log(actor, {
      action: 'bulk.cancel_day',
      entityType: 'doctor',
      entityId: dto.doctorId,
      changes: {
        date: dto.date,
        chamberId: dto.chamberId ?? null,
        cancelled: result.cancelled,
        failed: result.failed.length,
      },
    });
    return result;
  }

  /**
   * Switches many doctors or patients on or off. Each goes through the same
   * update as the edit form, so sign-in ends or returns and the log is written.
   */
  async setActive(
    dto: BulkSetActiveDto,
    actor: AuthActor,
  ): Promise<BulkSetActiveResultDto> {
    const ids = [...new Set(dto.ids)];
    const result: BulkSetActiveResultDto = {
      requested: ids.length,
      done: 0,
      failed: [],
    };
    for (const id of ids) {
      try {
        if (dto.kind === 'doctor') {
          await this.doctors.update(id, { isActive: dto.isActive }, actor);
        } else {
          await this.patients.update(id, { isActive: dto.isActive }, actor);
        }
        result.done++;
      } catch (e) {
        result.failed.push({
          id,
          message: e instanceof Error ? e.message : 'Could not change',
        });
      }
    }
    await this.audit.log(actor, {
      action: 'bulk.set_active',
      entityType: dto.kind,
      entityId: 0,
      changes: { ids, isActive: dto.isActive, done: result.done },
    });
    return result;
  }
}
