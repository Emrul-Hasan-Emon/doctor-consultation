import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { Chamber, Hospital } from '../../../database/entities';
import type { AuthActor } from '../../auth/types/auth-actor';
import { GeoCommonService } from '../../geo/services/geo-common.service';
import { AuditService } from '../../shared/audit/audit.service';
import { paginated, Paginated } from '../../shared/dto/paginated';
import { RefDto, toRef } from '../../shared/dto/ref.dto';
import {
  UploadedImage,
  UploadService,
} from '../../shared/upload/upload.service';
import { countDoctorsWith } from '../../shared/utils/id-list';
import { escapeLike } from '../../shared/utils/like';
import {
  CreateHospitalDto,
  HospitalDto,
  HospitalListQueryDto,
  UpdateHospitalDto,
} from '../dtos/hospital.dto';

const REQUIRED_FIELDS = ['name', 'isActive', 'divisionId', 'districtId'];
const RELATIONS = {
  division: true,
  district: true,
  area: true,
  subArea: true,
} as const;
const LOGO_FOLDER = 'hospital';

@Injectable()
export class AdminHospitalService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly geo: GeoCommonService,
    private readonly uploads: UploadService,
  ) {}

  async list(query: HospitalListQueryDto): Promise<Paginated<HospitalDto>> {
    const { page, limit, search, isActive } = query;
    const qb = this.db.hospitalRepository
      .createQueryBuilder('h')
      .innerJoinAndSelect('h.division', 'division')
      .innerJoinAndSelect('h.district', 'district')
      .leftJoinAndSelect('h.area', 'area')
      .leftJoinAndSelect('h.subArea', 'subArea');
    if (isActive !== undefined) {
      qb.andWhere('h.isActive = :isActive', { isActive });
    }
    for (const key of ['divisionId', 'districtId', 'areaId'] as const) {
      if (query[key]) qb.andWhere(`h.${key} = :${key}`, { [key]: query[key] });
    }
    if (search) {
      qb.andWhere(
        '(h.name ILIKE :q OR h.nameBN ILIKE :q OR h.address ILIKE :q)',
        { q: `%${escapeLike(search)}%` },
      );
    }
    const [rows, total] = await qb
      .orderBy('h.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    const items = await Promise.all(rows.map((r) => this.toDto(r)));
    return paginated(items, total, page, limit);
  }

  options(): Promise<RefDto[]> {
    return this.db.hospitalRepository.find({
      select: { id: true, name: true, nameBN: true },
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async get(id: number, manager?: EntityManager): Promise<HospitalDto> {
    const row = await (manager ?? this.db.manager)
      .getRepository(Hospital)
      .findOne({ where: { id }, relations: RELATIONS });
    if (!row) throw new NotFoundException('Hospital not found');
    return this.toDto(row);
  }

  create(dto: CreateHospitalDto, actor: AuthActor): Promise<HospitalDto> {
    return this.db.transaction(async (manager) => {
      await this.assertNameFree(dto.name, manager);
      await this.geo.assertSelection(manager, dto);
      const repo = manager.getRepository(Hospital);
      const row = await repo.save(repo.create({ ...dto }));
      await this.log(manager, actor, 'create', row.id, { ...dto });
      return this.get(row.id, manager);
    });
  }

  update(
    id: number,
    dto: UpdateHospitalDto,
    actor: AuthActor,
  ): Promise<HospitalDto> {
    for (const key of REQUIRED_FIELDS) {
      if ((dto as Record<string, unknown>)[key] === null) {
        throw new BadRequestException(`${key} cannot be null`);
      }
    }
    return this.db.transaction(async (manager) => {
      const row = await this.lock(manager, id);
      if (dto.name !== undefined && dto.name !== row.name) {
        await this.assertNameFree(dto.name, manager, id);
      }
      const selection = {
        divisionId: dto.divisionId ?? row.divisionId,
        districtId: dto.districtId ?? row.districtId,
        areaId: dto.areaId !== undefined ? dto.areaId : row.areaId,
        subAreaId: dto.subAreaId !== undefined ? dto.subAreaId : row.subAreaId,
      };
      await this.geo.assertSelection(manager, selection);
      if (Object.keys(dto).length) {
        await manager.getRepository(Hospital).update(id, { ...dto });
      }
      await this.log(manager, actor, 'update', id, { ...dto });
      return this.get(id, manager);
    });
  }

  /** Refused while a chamber or a doctor points at it; deactivate instead. */
  async remove(id: number, actor: AuthActor): Promise<void> {
    const logo = await this.db.transaction(async (manager) => {
      const row = await this.lock(manager, id);
      const chambers = await manager
        .getRepository(Chamber)
        .count({ where: { hospitalId: id }, withDeleted: true });
      const doctors = await countDoctorsWith(manager, 'hospitalIds', id);
      if (chambers || doctors) {
        throw new ConflictException(
          `Hospital is used by ${doctors} doctor(s) and ${chambers} chamber(s). Deactivate it instead.`,
        );
      }
      await manager.getRepository(Hospital).delete(id);
      await this.log(manager, actor, 'delete', id, { name: row.name });
      return row.imagePath;
    });
    await this.uploads.remove(logo);
  }

  async setLogo(
    id: number,
    file: UploadedImage | undefined,
    actor: AuthActor,
  ): Promise<HospitalDto> {
    await this.get(id);
    await this.uploads.replaceImage(file, LOGO_FOLDER, 'public', (stored) =>
      this.saveLogo(id, stored, actor),
    );
    return this.get(id);
  }

  async removeLogo(id: number, actor: AuthActor): Promise<HospitalDto> {
    await this.uploads.remove(await this.saveLogo(id, null, actor));
    return this.get(id);
  }

  /** Returns the replaced file's path. */
  private saveLogo(
    id: number,
    stored: { path: string; url: string } | null,
    actor: AuthActor,
  ): Promise<string | null> {
    return this.db.transaction(async (manager) => {
      const row = await this.lock(manager, id);
      await manager.getRepository(Hospital).update(id, {
        imagePath: stored?.path ?? null,
        imageUrl: stored?.url ?? null,
      });
      await this.log(manager, actor, 'logo', id, {
        imagePath: stored?.path ?? null,
      });
      return row.imagePath;
    });
  }

  private async lock(manager: EntityManager, id: number) {
    const row = await manager.getRepository(Hospital).findOne({
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!row) throw new NotFoundException('Hospital not found');
    return row;
  }

  private async assertNameFree(
    name: string,
    manager: EntityManager,
    exceptId?: number,
  ): Promise<void> {
    const existing = await manager
      .getRepository(Hospital)
      .findOne({ where: { name } });
    if (existing && existing.id !== exceptId) {
      throw new ConflictException(`Hospital "${name}" already exists`);
    }
  }

  private log(
    manager: EntityManager,
    actor: AuthActor,
    action: string,
    id: number,
    changes: Record<string, unknown>,
  ) {
    return this.audit.log(
      actor,
      {
        action: `hospital.${action}`,
        entityType: 'hospital',
        entityId: id,
        changes,
      },
      manager,
    );
  }

  private async toDto(h: Hospital): Promise<HospitalDto> {
    return {
      id: h.id,
      name: h.name,
      nameBN: h.nameBN,
      imagePath: h.imagePath,
      imageUrl: await this.uploads.url(h.imagePath, h.imageUrl),
      address: h.address,
      addressBN: h.addressBN,
      description: h.description,
      descriptionBN: h.descriptionBN,
      isActive: h.isActive,
      divisionId: h.divisionId,
      districtId: h.districtId,
      areaId: h.areaId,
      subAreaId: h.subAreaId,
      division: toRef(h.division),
      district: toRef(h.district),
      area: h.area ? toRef(h.area) : null,
      subArea: h.subArea ? toRef(h.subArea) : null,
      createdAt: h.createdAt,
      updatedAt: h.updatedAt,
    };
  }
}
