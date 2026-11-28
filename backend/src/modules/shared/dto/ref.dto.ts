import { ApiProperty } from '@nestjs/swagger';

/** A related record, shown by name. */
export class RefDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true, type: String }) nameBN: string | null;
}

export const toRef = (r: RefDto): RefDto => ({
  id: r.id,
  name: r.name,
  nameBN: r.nameBN,
});
