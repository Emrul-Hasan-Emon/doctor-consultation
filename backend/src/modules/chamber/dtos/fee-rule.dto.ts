import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, Max, Min } from 'class-validator';
import { VisitKind, WindowUnit } from '../../../database/enums';

/** One fee time frame of a chamber, counted from the last consultation there. */
export class FeeRuleDto {
  @ApiProperty({ enum: VisitKind })
  @IsEnum(VisitKind)
  kind: VisitKind;

  @ApiProperty({ minimum: 1, description: 'At most 365 days or 36 months' })
  @IsInt()
  @Min(1)
  @Max(365)
  withinValue: number;

  @ApiProperty({ enum: WindowUnit })
  @IsEnum(WindowUnit)
  withinUnit: WindowUnit;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  fee: number;
}
