import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import {
  ActorType,
  AppointmentStatus,
  ChamberType,
  PaymentEvent,
  PaymentMethod,
  PaymentStatus,
} from '../../../database/enums';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATE_MSG = 'must be a date in YYYY-MM-DD format';

export class PaymentGatewayChoiceDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty() slug: string;
  @ApiProperty({ nullable: true, type: String }) iconUrl: string | null;
  @ApiProperty({ nullable: true, type: String }) description: string | null;
}

export class PaymentLogDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: PaymentEvent }) event: PaymentEvent;
  @ApiProperty({ enum: PaymentStatus, nullable: true })
  previousStatus: PaymentStatus | null;
  @ApiProperty({ enum: PaymentStatus }) currentStatus: PaymentStatus;
  @ApiProperty({ enum: ActorType, nullable: true })
  actorType: ActorType | null;
  @ApiProperty({ nullable: true, type: String }) actorName: string | null;
  @ApiProperty({ nullable: true, type: String }) gatewayName: string | null;
  @ApiProperty({ nullable: true, type: String }) gatewayReference:
    string | null;
  @ApiProperty({ nullable: true, type: String }) notes: string | null;
  @ApiProperty({ nullable: true, type: String }) attachmentUrl: string | null;
  @ApiPropertyOptional({
    description: 'What was sent to the gateway. Admin only.',
    nullable: true,
    type: Object,
  })
  payload?: Record<string, unknown> | null;
  @ApiPropertyOptional({
    description: 'What the gateway answered. Admin only.',
    nullable: true,
    type: Object,
  })
  response?: Record<string, unknown> | null;
  @ApiProperty() createdAt: Date;
}

/** The payment of an appointment, with its history. */
export class PaymentViewDto {
  @ApiProperty() id: number;
  @ApiProperty() amount: number;
  @ApiProperty({ enum: PaymentStatus }) status: PaymentStatus;
  @ApiProperty({ enum: PaymentMethod, nullable: true })
  method: PaymentMethod | null;
  @ApiProperty({ type: PaymentGatewayChoiceDto, nullable: true })
  gateway: PaymentGatewayChoiceDto | null;
  @ApiProperty({ nullable: true, type: String }) transactionId: string | null;
  @ApiProperty({ nullable: true, type: Object })
  payerInfo: Record<string, unknown> | null;
  @ApiProperty({ nullable: true, type: Date }) paidAt: Date | null;
  @ApiProperty({
    nullable: true,
    type: Date,
    description: 'An unpaid advance booking is cancelled after this time',
  })
  holdExpiresAt: Date | null;
  @ApiProperty({
    description: 'The patient may pay it online now (PAY NOW)',
  })
  canPayOnline: boolean;
  @ApiProperty({
    description: 'Staff may mark it paid or take it back, by hand',
  })
  canManage: boolean;
  @ApiProperty({ type: [PaymentLogDto] }) history: PaymentLogDto[];
}

/** Notes and an optional proof, sent as a form. */
export class MarkPaidDto {
  @ApiPropertyOptional({ maxLength: 1000 })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class RevertPaymentDto {
  @ApiProperty({ maxLength: 1000, description: 'Why it is taken back' })
  @IsString()
  @MaxLength(1000)
  notes: string;
}

const ONLINE_METHODS = [
  PaymentMethod.MFS,
  PaymentMethod.BANK,
  PaymentMethod.CARD,
] as const;

export class StartPaymentDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  gatewayId: number;

  @ApiProperty({ enum: ONLINE_METHODS })
  @IsIn(ONLINE_METHODS)
  method: (typeof ONLINE_METHODS)[number];

  @ApiProperty({
    description:
      'MFS: {provider, mobile}. BANK: {bankName, accountHolderName, accountNo, branch?, routingNo?}. CARD: {cardHolderName?, last4?, brand?}',
    type: Object,
  })
  @IsObject()
  payerInfo: Record<string, unknown>;
}

export class SandboxCompleteDto {
  @ApiProperty() @IsString() @MaxLength(255) reference: string;
  @ApiProperty({ enum: ['SUCCESS', 'FAILED'] })
  @IsIn(['SUCCESS', 'FAILED'])
  outcome: 'SUCCESS' | 'FAILED';
}

export class GatewayCallbackDto {
  @ApiProperty() @IsString() @MaxLength(255) reference: string;
  @ApiProperty({ enum: ['SUCCESS', 'FAILED'] })
  @IsIn(['SUCCESS', 'FAILED'])
  status: 'SUCCESS' | 'FAILED';
  @ApiProperty() @Type(() => Number) @IsInt() @Min(0) amount: number;
  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  transactionId?: string | null;
  @ApiProperty({ description: 'Signature of the fields above' })
  @IsString()
  @MaxLength(200)
  signature: string;
}

export class StartPaymentResultDto {
  @ApiProperty() reference: string;
  @ApiProperty() amount: number;
  @ApiProperty({ type: PaymentGatewayChoiceDto })
  gateway: PaymentGatewayChoiceDto;
  @ApiProperty({
    description: 'A test gateway: finish it with the sandbox-complete call',
  })
  sandbox: boolean;
  @ApiProperty({ nullable: true, type: String })
  redirectUrl: string | null;
}

export class PaymentListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiPropertyOptional({ enum: PaymentMethod })
  @IsOptional()
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  gatewayId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  chamberId?: number;

  @ApiPropertyOptional({ description: 'Admin only' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  doctorId?: number;

  @ApiPropertyOptional({ description: 'Not for patients' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  patientId?: number;

  @ApiPropertyOptional({ description: 'Appointment date from' })
  @IsOptional()
  @Matches(DATE_RE, { message: `from ${DATE_MSG}` })
  from?: string;

  @ApiPropertyOptional({ description: 'Appointment date to' })
  @IsOptional()
  @Matches(DATE_RE, { message: `to ${DATE_MSG}` })
  to?: string;

  @ApiPropertyOptional({ description: 'Paid on or after' })
  @IsOptional()
  @Matches(DATE_RE, { message: `paidFrom ${DATE_MSG}` })
  paidFrom?: string;

  @ApiPropertyOptional({ description: 'Paid on or before' })
  @IsOptional()
  @Matches(DATE_RE, { message: `paidTo ${DATE_MSG}` })
  paidTo?: string;
}

export class PaymentListItemDto {
  @ApiProperty() id: number;
  @ApiProperty() appointmentId: number;
  @ApiProperty() amount: number;
  @ApiProperty({ enum: PaymentStatus }) status: PaymentStatus;
  @ApiProperty({ enum: PaymentMethod, nullable: true })
  method: PaymentMethod | null;
  @ApiProperty({ nullable: true, type: String }) gatewayName: string | null;
  @ApiProperty({ nullable: true, type: String }) transactionId: string | null;
  @ApiProperty({ nullable: true, type: Date }) paidAt: Date | null;
  @ApiProperty() createdAt: Date;
  @ApiProperty() appointmentDate: string;
  @ApiProperty() slotStartTime: string;
  @ApiProperty() slotNumber: number;
  @ApiProperty({ enum: AppointmentStatus })
  appointmentStatus: AppointmentStatus;
  @ApiProperty() patientId: number;
  @ApiProperty() patientName: string;
  @ApiProperty() patientMobile: string;
  @ApiProperty() doctorId: number;
  @ApiProperty() doctorName: string;
  @ApiProperty() chamberId: number;
  @ApiProperty() chamberName: string;
  @ApiProperty({ enum: ChamberType }) chamberType: ChamberType;
}
