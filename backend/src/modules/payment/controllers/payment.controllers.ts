import {
  Body,
  Controller,
  Get,
  HttpCode,
  Injectable,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import { PatientGuard } from '../../auth/guards/patient.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import {
  GatewayCallbackDto,
  MarkPaidDto,
  PaymentGatewayChoiceDto,
  PaymentListItemDto,
  PaymentListQueryDto,
  PaymentViewDto,
  RevertPaymentDto,
  SandboxCompleteDto,
  StartPaymentDto,
  StartPaymentResultDto,
} from '../dtos/payment.dto';
import { PaymentListService } from '../services/payment-list.service';
import { PaymentService } from '../services/payment.service';

const PROOF = () =>
  FileInterceptor('file', {
    limits: { fileSize: 21 * 1024 * 1024, files: 1, fields: 4 },
  });

/** Changes to a payment, by hand, on the appointment: admin, doctor and staff. */
@Injectable()
abstract class StaffPaymentController {
  constructor(
    protected readonly service: PaymentService,
    protected readonly lists: PaymentListService,
  ) {}

  @Post('appointment/:appointmentId/mark-paid')
  @HttpCode(200)
  @UseInterceptors(PROOF())
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'The patient paid in cash',
    description: 'Optional notes and a proof file (field "file").',
  })
  @ApiOkResponse({ type: PaymentViewDto })
  markPaid(
    @Actor() actor: AuthActor,
    @Param('appointmentId', ParseIntPipe) appointmentId: number,
    @Body() dto: MarkPaidDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.service.markPaid(actor, appointmentId, dto.notes, file);
  }

  @Post('appointment/:appointmentId/revert')
  @HttpCode(200)
  @UseInterceptors(PROOF())
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Take a cash payment back to due',
    description: 'Notes are required. A proof file is optional.',
  })
  @ApiOkResponse({ type: PaymentViewDto })
  revert(
    @Actor() actor: AuthActor,
    @Param('appointmentId', ParseIntPipe) appointmentId: number,
    @Body() dto: RevertPaymentDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.service.revert(actor, appointmentId, dto.notes, file);
  }
}

@ApiTags('Admin / Payment')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/payment')
export class AdminPaymentController extends StaffPaymentController {
  @Get()
  @ApiOperation({ summary: 'All payments' })
  @ApiPaginatedResponse(PaymentListItemDto)
  list(@Query() query: PaymentListQueryDto) {
    return this.lists.list({}, query);
  }
}

@ApiTags('Doctor / Payment')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/payment')
export class DoctorPaymentController extends StaffPaymentController {
  @Get()
  @ApiOperation({ summary: "The doctor's payments" })
  @ApiPaginatedResponse(PaymentListItemDto)
  list(@Actor() actor: AuthActor, @Query() query: PaymentListQueryDto) {
    return this.lists.list(
      { doctorId: actor.doctorId as number },
      { ...query, doctorId: undefined },
    );
  }
}

@ApiTags('Patient / Payment')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/payment')
export class PatientPaymentController {
  constructor(
    private readonly service: PaymentService,
    private readonly lists: PaymentListService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'My payments' })
  @ApiPaginatedResponse(PaymentListItemDto)
  list(@Actor() actor: AuthActor, @Query() query: PaymentListQueryDto) {
    return this.lists.list(
      {
        patientId: actor.profileId,
        ...(actor.doctorId ? { doctorId: actor.doctorId } : {}),
      },
      { ...query, doctorId: undefined, patientId: undefined },
    );
  }

  @Get('gateways')
  @ApiOperation({ summary: 'The gateways to choose from for PAY NOW' })
  @ApiOkResponse({ type: [PaymentGatewayChoiceDto] })
  gateways() {
    return this.service.gatewayChoices();
  }

  @Post('appointment/:appointmentId/pay')
  @HttpCode(200)
  @ApiOperation({
    summary: 'PAY NOW: start an online payment of the appointment',
    description:
      'Uses the appointment’s one payment. Each try is added to its history; a failed try leaves it due.',
  })
  @ApiOkResponse({ type: StartPaymentResultDto })
  pay(
    @Actor() actor: AuthActor,
    @Param('appointmentId', ParseIntPipe) appointmentId: number,
    @Body() dto: StartPaymentDto,
  ) {
    return this.service.start(actor, appointmentId, dto);
  }

  @Post('appointment/:appointmentId/sandbox-complete')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Finish a test gateway payment as paid or failed',
    description: 'Only where the sandbox gateway is allowed.',
  })
  @ApiOkResponse({ type: PaymentViewDto })
  sandboxComplete(
    @Actor() actor: AuthActor,
    @Param('appointmentId', ParseIntPipe) appointmentId: number,
    @Body() dto: SandboxCompleteDto,
  ) {
    return this.service.sandboxComplete(
      actor,
      appointmentId,
      dto.reference,
      dto.outcome,
    );
  }
}

/** Where a gateway reports back. Open to the internet, so every call is verified. */
@ApiTags('Payment gateway callback')
@Controller('api/payment/callback')
export class PaymentCallbackController {
  constructor(private readonly service: PaymentService) {}

  @Post(':slug')
  @HttpCode(200)
  @ApiOperation({ summary: 'A gateway reports a payment (signed)' })
  callback(@Param('slug') slug: string, @Body() dto: GatewayCallbackDto) {
    return this.service.handleCallback(slug, dto);
  }
}
