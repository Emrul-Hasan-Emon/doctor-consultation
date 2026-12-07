import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager, LessThanOrEqual } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import {
  Appointment,
  Chamber,
  ChamberFeeRule,
  DoctorPatient,
} from '../../../database/entities';
import { AppointmentStatus, VisitKind } from '../../../database/enums';
import { FeeQuote, quoteFee } from '../../chamber/utils/fee-plan';
import { isValidDate } from '../../shared/utils/date';
import { FeeQuoteQueryDto } from '../dtos/appointment-query.dto';
import {
  AppointmentQuoteDto,
  VisitQuoteDto,
} from '../dtos/appointment-response.dto';

export interface Priced {
  quote: FeeQuote;
  /** The completed consultation the time was counted from, if it mattered. */
  referenceAppointmentId: number | null;
}

const toVisitQuote = ({ quote }: Priced): VisitQuoteDto =>
  quote.allowed
    ? { allowed: true, fee: quote.fee, window: quote.window, reason: null }
    : { allowed: false, fee: null, window: null, reason: quote.reason };

/** What a visit costs, from the chamber's fee plan and the patient's history. */
@Injectable()
export class AppointmentFeeService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * The patient's last completed consultation in this chamber on or before
   * `date`. Report shows and other chambers never count.
   */
  lastConsultation(
    m: EntityManager,
    patientId: number,
    chamberId: number,
    date: string,
  ): Promise<Appointment | null> {
    return m.getRepository(Appointment).findOne({
      where: {
        patientId,
        chamberId,
        visitKind: VisitKind.CONSULTATION,
        status: AppointmentStatus.COMPLETED,
        appointmentDate: LessThanOrEqual(date),
      },
      order: { appointmentDate: 'DESC', slotStartTime: 'DESC', id: 'DESC' },
    });
  }

  async price(
    m: EntityManager,
    chamber: Chamber,
    patientId: number,
    kind: VisitKind,
    date: string,
  ): Promise<Priced> {
    const last = await this.lastConsultation(m, patientId, chamber.id, date);
    const rules = await m
      .getRepository(ChamberFeeRule)
      .findBy({ chamberId: chamber.id });
    const quote = quoteFee(
      {
        fee: chamber.fee,
        chargesReportFee: chamber.chargesReportFee,
        rules,
      },
      kind,
      date,
      last?.appointmentDate ?? null,
    );
    // A standard consultation fee owes nothing to the earlier visit.
    const counted =
      quote.allowed && (kind === VisitKind.REPORT || quote.window !== null);
    return {
      quote,
      referenceAppointmentId: counted ? (last?.id ?? null) : null,
    };
  }

  /** Both prices of a visit, before it is booked. */
  async quote(
    query: FeeQuoteQueryDto & { doctorId: number },
  ): Promise<AppointmentQuoteDto> {
    const { doctorId, patientId, chamberId, date } = query;
    if (!isValidDate(date)) throw new BadRequestException('Invalid date');
    const m = this.db.manager;
    const chamber = await m.findOne(Chamber, {
      where: { id: chamberId, doctorId },
    });
    if (!chamber) {
      throw new NotFoundException('Chamber not found for this doctor');
    }
    // Also keeps a doctor from reading the history of someone else's patient.
    const linked = await m.exists(DoctorPatient, {
      where: { doctorId, patientId, isActive: true },
    });
    if (!linked) {
      throw new BadRequestException('Patient is not linked to this doctor');
    }
    const last = await this.lastConsultation(m, patientId, chamberId, date);
    const priced = (kind: VisitKind) =>
      this.price(m, chamber, patientId, kind, date);
    return {
      date,
      standardFee: chamber.fee,
      lastConsultation: last
        ? { appointmentId: last.id, date: last.appointmentDate }
        : null,
      consultation: toVisitQuote(await priced(VisitKind.CONSULTATION)),
      report: toVisitQuote(await priced(VisitKind.REPORT)),
    };
  }
}
