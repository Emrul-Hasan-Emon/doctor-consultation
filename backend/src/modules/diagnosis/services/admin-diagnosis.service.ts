import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { DoctorMedicineService } from '../../medicine/services/doctor-medicine.service';
import { MedicineInputDto, SaveDiagnosisDto } from '../dtos/diagnosis.dto';
import { HistoryType } from '../dtos/history.dto';
import { SaveItemDto, SavedItemQueryDto } from '../dtos/saved-item.dto';
import { DoctorDiagnosisService } from './doctor-diagnosis.service';
import { DoctorHistoryService } from './doctor-history.service';
import { DoctorPrescriptionPdfService } from './doctor-prescription-pdf.service';
import { DoctorSavedItemService } from './doctor-saved-item.service';

/**
 * The clinic writes prescriptions on the doctor's behalf. Everything is the
 * doctor's own logic, run for the doctor of the appointment.
 */
@Injectable()
export class AdminDiagnosisService {
  constructor(
    private readonly db: DatabaseService,
    private readonly prescriptions: DoctorDiagnosisService,
    private readonly pdfs: DoctorPrescriptionPdfService,
    private readonly history: DoctorHistoryService,
    private readonly saved: DoctorSavedItemService,
    private readonly medicines: DoctorMedicineService,
  ) {}

  /** The doctor whose lists are used: it has to exist. */
  private async doctor(doctorId: number): Promise<number> {
    const d = await this.db.doctorRepository.findOne({
      where: { id: doctorId },
      select: { id: true },
    });
    if (!d) throw new NotFoundException('Doctor not found');
    return d.id;
  }

  private async doctorOfAppointment(appointmentId: number): Promise<number> {
    const a = await this.db.appointmentRepository.findOne({
      where: { id: appointmentId },
      select: { id: true, doctorId: true },
    });
    if (!a) throw new NotFoundException('Appointment not found');
    return a.doctorId;
  }

  private async doctorOfDiagnosis(id: number): Promise<number> {
    const d = await this.db.diagnosisRepository.findOne({
      where: { id },
      select: { id: true, doctorId: true },
    });
    if (!d) throw new NotFoundException('Prescription not found');
    return d.doctorId;
  }

  async open(appointmentId: number) {
    return this.prescriptions.open(
      await this.doctorOfAppointment(appointmentId),
      appointmentId,
    );
  }

  async addAnother(appointmentId: number) {
    return this.prescriptions.addAnother(
      await this.doctorOfAppointment(appointmentId),
      appointmentId,
    );
  }

  async all(appointmentId: number) {
    return this.prescriptions.listForAppointment(
      await this.doctorOfAppointment(appointmentId),
      appointmentId,
    );
  }

  async byAppointment(appointmentId: number, sequence?: number) {
    return this.prescriptions.byAppointment(
      await this.doctorOfAppointment(appointmentId),
      appointmentId,
      sequence,
    );
  }

  async save(id: number, dto: SaveDiagnosisDto) {
    return this.prescriptions.save(await this.doctorOfDiagnosis(id), id, dto);
  }

  async complete(actor: AuthActor, id: number) {
    const doctorId = await this.doctorOfDiagnosis(id);
    const done = await this.prescriptions.complete(actor, doctorId, id);
    this.pdfs.prepare(doctorId, id);
    return done;
  }

  async pdf(id: number) {
    return this.pdfs.link(await this.doctorOfDiagnosis(id), id);
  }

  async past(id: number) {
    return this.history.past(await this.doctorOfDiagnosis(id), id);
  }

  async addHistory(id: number, type: HistoryType, dto: object) {
    return this.history.add(await this.doctorOfDiagnosis(id), id, type, dto);
  }

  async removeHistory(id: number, type: HistoryType, rowId: number) {
    return this.history.remove(
      await this.doctorOfDiagnosis(id),
      id,
      type,
      rowId,
    );
  }

  searchCatalog(search: string | undefined) {
    return this.medicines.search(search);
  }

  // The doctor's saved lists, used while writing on their behalf.
  async savedItems(doctorId: number, query: SavedItemQueryDto) {
    return this.saved.list(await this.doctor(doctorId), query);
  }

  async saveItem(doctorId: number, dto: SaveItemDto) {
    return this.saved.save(await this.doctor(doctorId), dto);
  }

  async removeItem(doctorId: number, id: number) {
    return this.saved.remove(await this.doctor(doctorId), id);
  }

  async savedMedicines(doctorId: number) {
    return this.medicines.saved(await this.doctor(doctorId));
  }

  async saveMedicine(doctorId: number, dto: MedicineInputDto) {
    return this.medicines.save(await this.doctor(doctorId), dto);
  }

  async removeMedicine(doctorId: number, id: number) {
    return this.medicines.remove(await this.doctor(doctorId), id);
  }
}
