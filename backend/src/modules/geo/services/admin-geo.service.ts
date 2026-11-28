import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager, ObjectLiteral, Repository } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { Area, District, Division, SubArea } from '../../../database/entities';
import type { AuthActor } from '../../auth/types/auth-actor';
import { AuditService } from '../../shared/audit/audit.service';
import { paginated, Paginated } from '../../shared/dto/paginated';
import { RefDto, toRef } from '../../shared/dto/ref.dto';
import { escapeLike } from '../../shared/utils/like';
import {
  CreateGeoDto,
  GeoDto,
  GeoListQueryDto,
  GeoParentQueryDto,
  UpdateGeoDto,
} from '../dtos/geo.dto';
import { GEO_LEVELS, GeoLevel, ParentKey } from '../utils/geo-level';

interface GeoRow extends ObjectLiteral {
  id: number;
  name: string;
  nameBN: string | null;
  isActive: boolean;
  divisionId?: number;
  districtId?: number;
  areaId?: number;
  division?: RefDto;
  district?: RefDto;
  area?: RefDto;
  createdAt: Date;
  updatedAt: Date;
}

const ENTITIES = {
  [GeoLevel.DIVISION]: Division,
  [GeoLevel.DISTRICT]: District,
  [GeoLevel.AREA]: Area,
  [GeoLevel.SUB_AREA]: SubArea,
};

/** The level a parent key points at. */
const PARENT_LEVEL: Record<ParentKey, GeoLevel> = {
  divisionId: GeoLevel.DIVISION,
  districtId: GeoLevel.DISTRICT,
  areaId: GeoLevel.AREA,
};

const relationOf = (key: ParentKey) => key.slice(0, -2) as 'division';

@Injectable()
export class AdminGeoService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  async list(
    level: GeoLevel,
    query: GeoListQueryDto,
  ): Promise<Paginated<GeoDto>> {
    const { ancestors } = GEO_LEVELS[level];
    const qb = this.repo(level).createQueryBuilder('g');
    for (const key of ancestors) {
      qb.leftJoinAndSelect(`g.${relationOf(key)}`, relationOf(key));
      if (query[key]) {
        qb.andWhere(`g.${key} = :${key}`, { [key]: query[key] });
      }
    }
    if (query.isActive !== undefined) {
      qb.andWhere('g.isActive = :isActive', { isActive: query.isActive });
    }
    if (query.search?.trim()) {
      qb.andWhere('(g.name ILIKE :q OR g.nameBN ILIKE :q)', {
        q: `%${escapeLike(query.search.trim())}%`,
      });
    }
    const [rows, total] = await qb
      .orderBy('g.name', 'ASC')
      .addOrderBy('g.id', 'ASC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();
    return paginated(
      rows.map((r) => this.toDto(r)),
      total,
      query.page,
      query.limit,
    );
  }

  /** Active rows for pickers, optionally of one parent. */
  async options(level: GeoLevel, query: GeoParentQueryDto) {
    const where: Record<string, unknown> = { isActive: true };
    for (const key of GEO_LEVELS[level].ancestors) {
      if (query[key]) where[key] = query[key];
    }
    const rows = await this.repo(level).find({
      where,
      order: { name: 'ASC' },
    });
    const parent = GEO_LEVELS[level].parent;
    return rows.map((r) => ({
      ...toRef(r),
      ...(parent ? { [parent]: r[parent] } : {}),
    }));
  }

  async get(level: GeoLevel, id: number, m?: EntityManager): Promise<GeoDto> {
    const row = await this.repo(level, m).findOne({
      where: { id },
      relations: Object.fromEntries(
        GEO_LEVELS[level].ancestors.map((k) => [relationOf(k), true]),
      ),
    });
    if (!row) throw this.notFound(level);
    return this.toDto(row);
  }

  create(
    level: GeoLevel,
    dto: CreateGeoDto,
    actor: AuthActor,
  ): Promise<GeoDto> {
    return this.db.transaction(async (m) => {
      const { parent } = GEO_LEVELS[level];
      const parents = parent
        ? await this.resolveParents(m, level, dto[parent], dto)
        : {};
      await this.assertNameFree(m, level, dto.name, parents, null);
      const repo = this.repo(level, m);
      const row = await repo.save(
        repo.create({
          name: dto.name.trim(),
          nameBN: dto.nameBN?.trim() || null,
          isActive: dto.isActive ?? true,
          ...parents,
        }),
      );
      await this.log(m, actor, level, 'create', row.id, { ...dto });
      return this.get(level, row.id, m);
    });
  }

  update(
    level: GeoLevel,
    id: number,
    dto: UpdateGeoDto,
    actor: AuthActor,
  ): Promise<GeoDto> {
    if (dto.name === null || dto.isActive === null) {
      throw new BadRequestException('name and isActive cannot be null');
    }
    return this.db.transaction(async (m) => {
      const row = await this.lock(m, level, id);
      const { parent } = GEO_LEVELS[level];
      let parents: Partial<Record<ParentKey, number>> = {};
      for (const key of GEO_LEVELS[level].ancestors) parents[key] = row[key];
      if (parent && dto[parent] && dto[parent] !== row[parent]) {
        // Moving would leave children and addresses pointing at the old parent.
        await this.assertUnused(m, level, id, 'moved');
        parents = await this.resolveParents(m, level, dto[parent], dto);
      }
      const name = dto.name?.trim() ?? row.name;
      await this.assertNameFree(m, level, name, parents, id);
      await this.repo(level, m).save(
        Object.assign(row, {
          name,
          ...(dto.nameBN !== undefined
            ? { nameBN: dto.nameBN?.trim() || null }
            : {}),
          ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
          ...parents,
        }),
      );
      await this.log(m, actor, level, 'update', id, { ...dto });
      return this.get(level, id, m);
    });
  }

  /** Only unused rows can be deleted; deactivate the others. */
  async remove(level: GeoLevel, id: number, actor: AuthActor): Promise<void> {
    await this.db.transaction(async (m) => {
      const row = await this.lock(m, level, id);
      await this.assertUnused(m, level, id, 'deleted');
      await this.repo(level, m).delete(id);
      await this.log(m, actor, level, 'delete', id, { name: row.name });
    });
  }

  private repo(level: GeoLevel, m?: EntityManager): Repository<GeoRow> {
    return (m ?? this.db.manager).getRepository<GeoRow>(ENTITIES[level]);
  }

  private notFound(level: GeoLevel) {
    return new NotFoundException(`${GEO_LEVELS[level].label} not found`);
  }

  private async lock(m: EntityManager, level: GeoLevel, id: number) {
    const row = await this.repo(level, m).findOne({
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!row) throw this.notFound(level);
    return row;
  }

  /** Takes the ancestors from the direct parent, so they cannot disagree. */
  private async resolveParents(
    m: EntityManager,
    level: GeoLevel,
    parentId: number | undefined,
    given: Partial<Record<ParentKey, number>>,
  ): Promise<Partial<Record<ParentKey, number>>> {
    const key = GEO_LEVELS[level].parent as ParentKey;
    const label = GEO_LEVELS[PARENT_LEVEL[key]].label;
    if (!parentId) throw new BadRequestException(`${label} is required`);
    const parent = await this.repo(PARENT_LEVEL[key], m).findOne({
      where: { id: parentId },
      lock: { mode: 'pessimistic_read' },
    });
    if (!parent) throw new BadRequestException(`${label} not found`);
    const out: Partial<Record<ParentKey, number>> = {};
    for (const ancestor of GEO_LEVELS[level].ancestors) {
      const value = ancestor === key ? parentId : parent[ancestor];
      if (given[ancestor] && given[ancestor] !== value) {
        throw new BadRequestException(
          `${ancestor} does not match the chosen ${label.toLowerCase()}`,
        );
      }
      out[ancestor] = value;
    }
    return out;
  }

  private async assertNameFree(
    m: EntityManager,
    level: GeoLevel,
    name: string,
    parents: Partial<Record<ParentKey, number>>,
    ignoreId: number | null,
  ) {
    const { parent, label } = GEO_LEVELS[level];
    const qb = this.repo(level, m)
      .createQueryBuilder('g')
      .where('lower(g.name) = lower(:name)', { name: name.trim() });
    if (parent) {
      qb.andWhere(`g.${parent} = :parentId`, { parentId: parents[parent] });
    }
    if (ignoreId) qb.andWhere('g.id <> :ignoreId', { ignoreId });
    if (await qb.getExists()) {
      throw new ConflictException(`${label} "${name}" already exists`);
    }
  }

  private async assertUnused(
    m: EntityManager,
    level: GeoLevel,
    id: number,
    action: 'moved' | 'deleted',
  ) {
    const { usedBy, label } = GEO_LEVELS[level];
    const users = new Set<string>();
    // Table and column names come from the fixed GEO_LEVELS list.
    for (const [table, column] of usedBy) {
      const rows: unknown[] = await m.query(
        `SELECT 1 FROM "${table}" WHERE "${column}" = $1 LIMIT 1`,
        [id],
      );
      if (rows.length) users.add(table.replace('_', ' '));
    }
    if (users.size) {
      throw new ConflictException(
        `${label} cannot be ${action}: used by ${[...users].join(', ')}. Deactivate it instead.`,
      );
    }
  }

  private log(
    m: EntityManager,
    actor: AuthActor,
    level: GeoLevel,
    action: string,
    id: number,
    changes: Record<string, unknown>,
  ) {
    return this.audit.log(
      actor,
      {
        action: `${level}.${action}`,
        entityType: level,
        entityId: id,
        changes,
      },
      m,
    );
  }

  private toDto(r: GeoRow): GeoDto {
    return {
      id: r.id,
      name: r.name,
      nameBN: r.nameBN,
      isActive: r.isActive,
      divisionId: r.divisionId,
      districtId: r.districtId,
      areaId: r.areaId,
      division: r.division && toRef(r.division),
      district: r.district && toRef(r.district),
      area: r.area && toRef(r.area),
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  }
}
