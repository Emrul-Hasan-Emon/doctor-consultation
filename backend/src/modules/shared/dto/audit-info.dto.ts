import { ApiProperty } from '@nestjs/swagger';
import { ActorType } from '../../../database/enums';

/** Who created and last changed a row. Fields are null for seeded rows. */
export class AuditInfoDto {
  @ApiProperty({ type: Number, nullable: true }) createdBy: number | null;
  @ApiProperty({ type: String, nullable: true }) creatorName: string | null;
  @ApiProperty({ enum: ActorType, nullable: true })
  creatorType: ActorType | null;
  @ApiProperty({ type: Number, nullable: true }) updatedBy: number | null;
  @ApiProperty({ type: String, nullable: true }) updaterName: string | null;
  @ApiProperty({ enum: ActorType, nullable: true })
  updaterType: ActorType | null;
}

export function toAuditInfo(row: AuditInfoDto): AuditInfoDto {
  return {
    createdBy: row.createdBy,
    creatorName: row.creatorName,
    creatorType: row.creatorType,
    updatedBy: row.updatedBy,
    updaterName: row.updaterName,
    updaterType: row.updaterType,
  };
}
