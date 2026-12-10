import { Injectable, NotFoundException } from '@nestjs/common';
import { ActorType } from '../../../database/enums';
import type { AuthActor } from '../../auth/types/auth-actor';
import { Paginated } from '../../shared/dto/paginated';
import { CancelAppointmentDto } from '../dtos/appointment-body.dto';
import { FeeQuoteQueryDto, SlotsQueryDto } from '../dtos/appointment-query.dto';
import {
  AppointmentDetailDto,
  AppointmentListItemDto,
  AppointmentQuoteDto,
  AvailabilityDto,
  SlotsDto,
} from '../dtos/appointment-response.dto';
import {
  PatientAppointmentFeedQueryDto,
  PatientAppointmentListQueryDto,
  PatientAvailabilityQueryDto,
  PatientBookAppointmentDto,
  PatientFeeQuoteQueryDto,
} from '../dtos/patient-appointment.dto';
import { AppointmentAvailabilityService } from './appointment-availability.service';
import { AppointmentBookingService } from './appointment-booking.service';
import { AppointmentCommonService } from './appointment-common.service';
import { AppointmentFeeService } from './appointment-fee.service';

const toActor = (actor: AuthActor) => ({
  type: ActorType.PATIENT,
  id: actor.profileId,
});

/**
 * The signed in patient. Reads and cancels touch only their own appointments;
 * booking, slots and prices are for the doctor they chose at sign in.
 */
@Injectable()
export class PatientAppointmentService {
  constructor(
    private readonly common: AppointmentCommonService,
    private readonly availability: AppointmentAvailabilityService,
    private readonly booking: AppointmentBookingService,
    private readonly fees: AppointmentFeeService,
  ) {}

  /** The doctor chosen at sign in. */
  private doctorOf(actor: AuthActor): number {
    if (!actor.doctorId) throw new NotFoundException('Choose a doctor first');
    return actor.doctorId;
  }

  list(
    actor: AuthActor,
    query: PatientAppointmentListQueryDto,
  ): Promise<Paginated<AppointmentListItemDto>> {
    return this.common.list(
      { ...query, patientId: actor.profileId },
      query.from || query.date ? 'ASC' : 'DESC',
    );
  }

  feed(actor: AuthActor, query: PatientAppointmentFeedQueryDto) {
    return this.common.feed({ ...query, patientId: actor.profileId });
  }

  /** Someone else's appointment reads as missing. */
  async get(actor: AuthActor, id: number): Promise<AppointmentDetailDto> {
    const found = await this.common.get(id, undefined, 'PATIENT');
    if (found.patient.id !== actor.profileId) {
      throw new NotFoundException('Appointment not found');
    }
    return found;
  }

  getAvailability(
    actor: AuthActor,
    query: PatientAvailabilityQueryDto,
  ): Promise<AvailabilityDto> {
    return this.availability.availability({
      ...query,
      doctorId: this.doctorOf(actor),
    });
  }

  getSlots(actor: AuthActor, query: SlotsQueryDto): Promise<SlotsDto> {
    return this.availability.slots(query.turnId, query.date, {
      visitKind: query.visitKind,
      restrictToDoctorId: this.doctorOf(actor),
    });
  }

  quote(
    actor: AuthActor,
    query: PatientFeeQuoteQueryDto,
  ): Promise<AppointmentQuoteDto> {
    const input: FeeQuoteQueryDto & { doctorId: number } = {
      ...query,
      patientId: actor.profileId,
      doctorId: this.doctorOf(actor),
    };
    return this.fees.quote(input);
  }

  async book(
    actor: AuthActor,
    dto: PatientBookAppointmentDto,
  ): Promise<AppointmentDetailDto> {
    const doctorId = this.doctorOf(actor);
    const id = await this.booking.book(
      toActor(actor),
      { ...dto, doctorId, patientId: actor.profileId },
      { restrictToDoctorId: doctorId },
    );
    return this.get(actor, id);
  }

  async cancel(
    actor: AuthActor,
    id: number,
    dto: CancelAppointmentDto,
  ): Promise<AppointmentDetailDto> {
    await this.get(actor, id);
    await this.booking.cancel(toActor(actor), id, dto.reason ?? null);
    return this.get(actor, id);
  }
}
