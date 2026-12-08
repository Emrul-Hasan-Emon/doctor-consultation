import { ApiProperty } from '@nestjs/swagger';
import { ActorType, ChamberChangeKind } from '../../../database/enums';
import { PageMeta } from '../../shared/dto/paginated';

export class ChamberFieldChangeDto {
  @ApiProperty({ example: 'fee' }) field: string;
  @ApiProperty({ description: 'Value before; null when it had none' })
  from: unknown;
  @ApiProperty({ description: 'Value after; null when it was cleared' })
  to: unknown;
}

export class ChamberChangeLogDto {
  @ApiProperty() id: number;
  @ApiProperty() chamberId: number;
  @ApiProperty({ enum: ChamberChangeKind }) kind: ChamberChangeKind;
  @ApiProperty({ type: [ChamberFieldChangeDto] })
  changes: ChamberFieldChangeDto[];
  @ApiProperty() changedAt: Date;
  @ApiProperty({ type: Number, nullable: true }) changedById: number | null;
  @ApiProperty({ type: String, nullable: true }) changedByName: string | null;
  @ApiProperty({ enum: ActorType, nullable: true })
  changedByType: ActorType | null;
}

export class ChamberChangeLogPageDto {
  @ApiProperty({ type: [ChamberChangeLogDto] }) items: ChamberChangeLogDto[];
  @ApiProperty({ type: PageMeta }) meta: PageMeta;
}
