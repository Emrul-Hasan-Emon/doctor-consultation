import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import {
  CallEndReason,
  CallEventType,
  CallKind,
  CallStatus,
} from '../../../database/enums';

export class StartCallDto {
  @ApiProperty({ enum: CallKind })
  @IsEnum(CallKind)
  kind: CallKind;
}

export class CallSessionDto {
  @ApiProperty() id: number;
  @ApiProperty() appointmentId: number;
  @ApiProperty({ enum: CallKind }) kind: CallKind;
  @ApiProperty({ enum: CallStatus }) status: CallStatus;
  @ApiProperty() initiatedAt: Date;
  @ApiProperty({ description: 'Unanswered after this, it counts as missed' })
  ringingUntil: Date;
  @ApiPropertyOptional({ nullable: true }) answeredAt: Date | null;
  @ApiPropertyOptional({ nullable: true }) endedAt: Date | null;
  @ApiPropertyOptional({ enum: CallEndReason, nullable: true })
  endReason: CallEndReason | null;
  @ApiProperty({ description: 'Talk time, not counting the ringing' })
  durationSeconds: number;
}

export class CallJoinDto {
  @ApiProperty({ type: CallSessionDto }) session: CallSessionDto;
  @ApiProperty({ description: 'Address of the media service' }) url: string;
  @ApiProperty({ description: 'Lets this person into this call only' })
  token: string;
}

export class IncomingCallDto extends CallSessionDto {
  @ApiProperty() doctorName: string;
}

export class CallEventDto {
  @ApiProperty({ enum: CallEventType }) type: CallEventType;
  @ApiProperty() occurredAt: Date;
  @ApiPropertyOptional({ nullable: true }) identity: string | null;
  @ApiPropertyOptional({ nullable: true }) actorType: string | null;
}

export class CallLogItemDto extends CallSessionDto {
  @ApiProperty({ type: [CallEventDto] }) events: CallEventDto[];
}

export class CallSummaryDto {
  @ApiProperty() attempts: number;
  @ApiProperty() answered: number;
  @ApiProperty() rejected: number;
  @ApiProperty() missed: number;
  @ApiProperty() cancelled: number;
  @ApiProperty({ description: 'Talk time of every answered call' })
  totalSeconds: number;
}

export class CallLogDto {
  @ApiProperty({ type: CallSummaryDto }) summary: CallSummaryDto;
  @ApiProperty({ type: [CallLogItemDto] }) calls: CallLogItemDto[];
}
