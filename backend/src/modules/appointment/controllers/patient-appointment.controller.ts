import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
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
import { PatientGuard } from '../../auth/guards/patient.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { CancelAppointmentDto } from '../dtos/appointment-body.dto';
import { SlotsQueryDto } from '../dtos/appointment-query.dto';
import {
  AppointmentDetailDto,
  AppointmentListPageDto,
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
import { PatientAppointmentService } from '../services/patient-appointment.service';

@ApiTags('Patient / Appointments')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/appointment')
export class PatientAppointmentController {
  constructor(private readonly service: PatientAppointmentService) {}

  @Get()
  @ApiOperation({ summary: 'My appointments, with any doctor' })
  @ApiOkResponse({ type: AppointmentListPageDto })
  list(
    @Actor() actor: AuthActor,
    @Query() query: PatientAppointmentListQueryDto,
  ) {
    return this.service.list(actor, query);
  }

  @Get('feed')
  @ApiOperation({
    summary: 'My bookings, newest first, as an endless list',
    description:
      'Cursor paging: send nextCursor of the last answer as cursor. Filter by doctor, status or dates.',
  })
  feed(
    @Actor() actor: AuthActor,
    @Query() query: PatientAppointmentFeedQueryDto,
  ) {
    return this.service.feed(actor, query);
  }

  @Get('availability')
  @ApiOperation({ summary: 'Open days of a chamber of my chosen doctor' })
  @ApiOkResponse({ type: AvailabilityDto })
  availability(
    @Actor() actor: AuthActor,
    @Query() query: PatientAvailabilityQueryDto,
  ) {
    return this.service.getAvailability(actor, query);
  }

  @Get('slots')
  @ApiOperation({ summary: 'Serials of one turn on one date' })
  @ApiOkResponse({ type: SlotsDto })
  slots(@Actor() actor: AuthActor, @Query() query: SlotsQueryDto) {
    return this.service.getSlots(actor, query);
  }

  @Get('quote')
  @ApiOperation({
    summary: 'What a consultation or report show would cost me',
  })
  @ApiOkResponse({ type: AppointmentQuoteDto })
  quote(@Actor() actor: AuthActor, @Query() query: PatientFeeQuoteQueryDto) {
    return this.service.quote(actor, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'One of my appointments' })
  @ApiOkResponse({ type: AppointmentDetailDto })
  get(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.get(actor, id);
  }

  @Post()
  @ApiOperation({
    summary: 'Ask for an appointment; it is pending until the clinic confirms',
  })
  @ApiCreatedResponse({ type: AppointmentDetailDto })
  book(@Actor() actor: AuthActor, @Body() dto: PatientBookAppointmentDto) {
    return this.service.book(actor, dto);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cancel my appointment while it has not started' })
  @ApiOkResponse({ type: AppointmentDetailDto })
  cancel(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelAppointmentDto,
  ) {
    return this.service.cancel(actor, id, dto);
  }
}
