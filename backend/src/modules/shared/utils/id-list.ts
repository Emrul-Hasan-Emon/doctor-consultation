import { BadRequestException } from '@nestjs/common';
import { EntityManager, EntityTarget, In } from 'typeorm';
import { Doctor } from '../../../database/entities';
import { RefDto, toRef } from '../dto/ref.dto';

/**
 * Doctors keep related ids in array columns (no pivot tables), so the database
 * cannot enforce them. These helpers do: check on write, refuse delete while
 * referenced.
 */
export type DoctorIdColumn = 'specialityIds' | 'degreeIds' | 'hospitalIds';

type Named = RefDto & { isActive: boolean };

/**
 * Throws unless every id exists. Ids not already on the record (`keep`) must
 * also be active. Share-locks the rows so a concurrent delete waits.
 */
export async function assertIds(
  manager: EntityManager,
  entity: EntityTarget<Named>,
  ids: number[],
  label: string,
  keep: number[] = [],
): Promise<void> {
  if (!ids.length) return;
  const rows = await manager.getRepository(entity).find({
    where: { id: In(ids) },
    lock: { mode: 'pessimistic_read' },
  });
  const byId = new Map(rows.map((r) => [r.id, r]));
  const missing = ids.filter((id) => !byId.has(id));
  if (missing.length) {
    throw new BadRequestException(`${label} not found: ${missing.join(', ')}`);
  }
  const inactive = ids.filter(
    (id) => !keep.includes(id) && !byId.get(id)?.isActive,
  );
  if (inactive.length) {
    throw new BadRequestException(
      `${label} not active: ${inactive.map((id) => byId.get(id)?.name).join(', ')}`,
    );
  }
}

/** Refs for many id lists with one query. Order of each list is kept. */
export async function refLookup(
  manager: EntityManager,
  entity: EntityTarget<Named>,
  ids: number[],
): Promise<(wanted: number[]) => RefDto[]> {
  const unique = [...new Set(ids)];
  const rows = unique.length
    ? await manager.getRepository(entity).find({ where: { id: In(unique) } })
    : [];
  const byId = new Map(rows.map((r) => [r.id, toRef(r)]));
  return (wanted) => wanted.flatMap((id) => byId.get(id) ?? []);
}

export function countDoctorsWith(
  manager: EntityManager,
  column: DoctorIdColumn,
  id: number,
): Promise<number> {
  return manager
    .getRepository(Doctor)
    .createQueryBuilder('d')
    .withDeleted()
    .where(`d.${column} @> ARRAY[:id]::int[]`, { id })
    .getCount();
}
