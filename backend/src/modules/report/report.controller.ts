import {
  Controller,
  Get,
  Header,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ActivityListQueryDto } from '../activity/dtos/activity.dto';
import { AppointmentListQueryDto } from '../appointment/dtos/appointment-query.dto';
import { AdminGuard } from '../auth/guards/admin.guard';
import { DoctorListQueryDto } from '../doctor/dtos/admin-doctor.dto';
import { PatientListQueryDto } from '../patient/dtos/admin-patient.dto';
import { AppointmentSummaryReportDto, SummaryQueryDto } from './report.dto';
import { ReportService } from './report.service';

const stamp = () =>
  new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);

function file(res: Response, name: string, csv: string) {
  res.set({
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${name}-${stamp()}.csv"`,
    'Cache-Control': 'no-store',
  });
  return new StreamableFile(Buffer.from(csv, 'utf8'));
}

@ApiTags('Admin / Reports')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/report')
export class ReportController {
  constructor(private readonly service: ReportService) {}

  @Get('appointments.csv')
  @ApiOperation({ summary: 'Appointments as CSV; same filters as the list' })
  @Header('X-Content-Type-Options', 'nosniff')
  async appointments(
    @Query() query: AppointmentListQueryDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return file(res, 'appointments', await this.service.appointmentsCsv(query));
  }

  @Get('patients.csv')
  @ApiOperation({ summary: 'Patients as CSV; same filters as the list' })
  async patients(
    @Query() query: PatientListQueryDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return file(res, 'patients', await this.service.patientsCsv(query));
  }

  @Get('doctors.csv')
  @ApiOperation({ summary: 'Doctors as CSV; same filters as the list' })
  async doctors(
    @Query() query: DoctorListQueryDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return file(res, 'doctors', await this.service.doctorsCsv(query));
  }

  @Get('activity.csv')
  @ApiOperation({ summary: 'Activity log as CSV; same filters as the list' })
  async activity(
    @Query() query: ActivityListQueryDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return file(res, 'activity', await this.service.activityCsv(query));
  }

  @Get('appointments/summary')
  @ApiOperation({ summary: 'Visits per doctor and per day in a date range' })
  @ApiOkResponse({ type: AppointmentSummaryReportDto })
  summary(@Query() query: SummaryQueryDto) {
    return this.service.appointmentSummary(query);
  }

  @Get('appointments/summary.csv')
  @ApiOperation({ summary: 'The per-doctor summary as CSV' })
  async summaryCsv(
    @Query() query: SummaryQueryDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return file(res, 'visit-summary', await this.service.summaryCsv(query));
  }
}
