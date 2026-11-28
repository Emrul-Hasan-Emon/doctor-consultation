import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { AuditService } from '../../shared/audit/audit.service';
import { toAuditInfo } from '../../shared/dto/audit-info.dto';
import { paginated, Paginated } from '../../shared/dto/paginated';
import { AuthActor } from '../../auth/types/auth-actor';
import { countDoctorsWith } from '../../shared/utils/id-list';
import { escapeLike } from '../../shared/utils/like';
import { DatabaseService } from '../../../database/database.service';
import { Degree } from '../../../database/entities';
import { RefDto } from '../../shared/dto/ref.dto';
import {
  CreateDegreeDto,
  DegreeDto,
  DegreeListQueryDto,
  UpdateDegreeDto,
} from '../dtos/degree.dto';

const REQUIRED_FIELDS = ['name', 'value', 'isActive'];

@Injectable()
export class AdminDegreeService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  async list(query: DegreeListQueryDto): Promise<Paginated<DegreeDto>> {
    const { page, limit, search, isActive } = query;
    const qb = this.db.degreeRepository.createQueryBuilder('s');
    if (isActive !== undefined)
      qb.andWhere('s.isActive = :isActive', { isActive });
    if (search) {
      qb.andWhere(
        `(s.name ILIKE :q OR s.nameBN ILIKE :q OR s.value ILIKE :q OR s.title ILIKE :q)`,
        { q: `%${escapeLike(search)}%` },
      );
    }
    const [items, total] = await qb
      .orderBy('s.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return paginated(
      items.map((s) => this.toDto(s)),
      total,
      page,
      limit,
    );
  }

  options(): Promise<RefDto[]> {
    return this.db.degreeRepository.find({
      select: { id: true, name: true, nameBN: true },
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async get(id: number): Promise<DegreeDto> {
    const row = await this.db.degreeRepository.findOne({ where: { id } });
    if (!row) throw new NotFoundException('Degree not found');
    return this.toDto(row);
  }

  create(dto: CreateDegreeDto, actor: AuthActor): Promise<DegreeDto> {
    return this.db.transaction(async (manager) => {
      await this.assertValueFree(dto.value, manager);
      const repo = manager.getRepository(Degree);
      const row = await repo.save(repo.create(dto));
      await this.audit.log(
        actor,
        {
          action: 'degree.create',
          entityType: 'degree',
          entityId: row.id,
          changes: { ...dto },
        },
        manager,
      );
      return this.toDto(row);
    });
  }

  update(
    id: number,
    dto: UpdateDegreeDto,
    actor: AuthActor,
  ): Promise<DegreeDto> {
    for (const key of REQUIRED_FIELDS) {
      if ((dto as Record<string, unknown>)[key] === null) {
        throw new BadRequestException(`${key} cannot be null`);
      }
    }
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(Degree);
      const row = await repo.findOne({ where: { id } });
      if (!row) throw new NotFoundException('Degree not found');
      if (dto.value !== undefined && dto.value !== row.value) {
        await this.assertValueFree(dto.value, manager, id);
      }
      Object.assign(row, dto);
      const saved = await repo.save(row);
      await this.audit.log(
        actor,
        {
          action: 'degree.update',
          entityType: 'degree',
          entityId: id,
          changes: { ...dto },
        },
        manager,
      );
      return this.toDto(saved);
    });
  }

  /** Hard delete: refused while any doctor uses the degree (deactivate instead). */
  async remove(id: number, actor: AuthActor): Promise<void> {
    await this.db.transaction(async (manager) => {
      const row = await manager.getRepository(Degree).findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!row) throw new NotFoundException('Degree not found');
      const inUse = await countDoctorsWith(manager, 'degreeIds', id);
      if (inUse > 0) {
        throw new ConflictException(
          `Degree is used by ${inUse} doctor(s). Deactivate it instead.`,
        );
      }
      await manager.getRepository(Degree).delete(id);
      await this.audit.log(
        actor,
        {
          action: 'degree.delete',
          entityType: 'degree',
          entityId: id,
          changes: { value: row.value },
        },
        manager,
      );
    });
  }

  private toDto(s: Degree): DegreeDto {
    return {
      id: s.id,
      name: s.name,
      nameBN: s.nameBN,
      title: s.title,
      titleBN: s.titleBN,
      description: s.description,
      descriptionBN: s.descriptionBN,
      value: s.value,
      icon: s.icon,
      isActive: s.isActive,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      audit: toAuditInfo(s),
    };
  }

  private async assertValueFree(
    value: string,
    manager: EntityManager,
    exceptId?: number,
  ): Promise<void> {
    const existing = await manager
      .getRepository(Degree)
      .findOne({ where: { value } });
    if (existing && existing.id !== exceptId) {
      throw new ConflictException(`Degree value "${value}" already exists`);
    }
  }
}
