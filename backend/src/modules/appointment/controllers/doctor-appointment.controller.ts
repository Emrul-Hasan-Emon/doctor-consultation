import { AppointmentQuoteDto } from '../dtos/appointment-response.dto';
import { FeeQuoteQueryDto } from '../dtos/appointment-query.dto';
import { MoveQuoteQueryDto } from '../dtos/appointment-query.dto';
import { MoveQuoteDto } from '../dtos/appointment-response.dto';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  AppointmentArrivalDto,
  CancelAppointmentDto,
  RescheduleAppointmentDto,
  UpdateAppointmentStatusDto,
} from '../dtos/appointment-body.dto';
import {
  AppointmentDetailDto,
  AppointmentListPageDto,
  AvailabilityDto,
  DoctorSummaryDto,
  SlotsDto,
} from '../dtos/appointment-response.dto';
import { SlotsQueryDto } from '../dtos/appointment-query.dto';
import {
  DoctorAppointmentListQueryDto,
  DoctorAvailabilityQueryDto,
  DoctorBookAppointmentDto,
} from '../dtos/doctor-appointment.dto';
import { DoctorAppointmentService } from '../services/doctor-appointment.service';

// The guard only lets doctors and their staff in, so doctorId is always set.
const own = (actor: AuthActor) => actor.doctorId as number;

@ApiTags('Doctor / Appointment')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/appointment')
export class DoctorAppointmentController {
  constructor(private readonly service: DoctorAppointmentService) {}

  @Get()
  @ApiOperation({ summary: "The doctor's appointments" })
  @ApiOkResponse({ type: AppointmentListPageDto })
  list(
    @Actor() actor: AuthActor,
    @Query() query: DoctorAppointmentListQueryDto,
  ) {
    return this.service.list(own(actor), query);
  }

  @Get('summary')
  @ApiOperation({ summary: "The doctor's dashboard numbers and appointments" })
  @ApiOkResponse({ type: DoctorSummaryDto })
  summary(@Actor() actor: AuthActor) {
    return this.service.summary(own(actor));
  }

  @Get('availability')
  @ApiOperation({ summary: 'Own chamber availability (max 31 days)' })
  @ApiOkResponse({ type: AvailabilityDto })
  availability(
    @Actor() actor: AuthActor,
    @Query() query: DoctorAvailabilityQueryDto,
  ) {
    return this.service.getAvailability(own(actor), query);
  }

  @Get('slots')
  @ApiOperation({ summary: 'Serials of an own turn on a date' })
  @ApiOkResponse({ type: SlotsDto })
  slots(@Actor() actor: AuthActor, @Query() query: SlotsQueryDto) {
    return this.service.getSlots(own(actor), query);
  }

  @Get('quote')
  @ApiOperation({
    summary: 'Fee of a consultation and a report show on a date',
  })
  @ApiOkResponse({ type: AppointmentQuoteDto })
  quote(@Actor() actor: AuthActor, @Query() query: FeeQuoteQueryDto) {
    return this.service.quote(own(actor), query);
  }

  @Get(':id')
  @ApiOkResponse({ type: AppointmentDetailDto })
  get(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.get(own(actor), id);
  }

  @Post()
  @ApiOperation({ summary: 'Book one of your patients' })
  @ApiCreatedResponse({ type: AppointmentDetailDto })
  book(@Actor() actor: AuthActor, @Body() dto: DoctorBookAppointmentDto) {
    return this.service.book(actor, own(actor), dto);
  }

  @Get(':id/reschedule-quote')
  @ApiOperation({ summary: 'The fee a move to a chamber and date would give' })
  @ApiOkResponse({ type: MoveQuoteDto })
  rescheduleQuote(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Query() query: MoveQuoteQueryDto,
  ) {
    return this.service.rescheduleQuote(own(actor), id, query);
  }

  @Post(':id/reschedule')
  @HttpCode(200)
  @ApiOperation({ summary: 'Move a scheduled appointment to another time' })
  @ApiOkResponse({ type: AppointmentDetailDto })
  reschedule(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RescheduleAppointmentDto,
  ) {
    return this.service.reschedule(actor, own(actor), id, dto);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @ApiOkResponse({ type: AppointmentDetailDto })
  cancel(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelAppointmentDto,
  ) {
    return this.service.cancel(actor, own(actor), id, dto);
  }

  @Post(':id/arrival')
  @HttpCode(200)
  @ApiOperation({
    summary: "Note that the patient has arrived, for today's queue",
  })
  @ApiOkResponse({ type: AppointmentDetailDto })
  arrival(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AppointmentArrivalDto,
  ) {
    return this.service.markArrival(actor, own(actor), id, dto.arrived);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Mark completed or no-show' })
  @ApiOkResponse({ type: AppointmentDetailDto })
  changeStatus(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.service.changeStatus(actor, own(actor), id, dto);
  }
}
