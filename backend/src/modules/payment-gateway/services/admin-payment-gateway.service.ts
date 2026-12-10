import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { PaymentGateway } from '../../../database/entities';
import type { AuthActor } from '../../auth/types/auth-actor';
import { AuditService } from '../../shared/audit/audit.service';
import { paginated, Paginated } from '../../shared/dto/paginated';
import {
  UploadedImage,
  UploadService,
} from '../../shared/upload/upload.service';
import { escapeLike } from '../../shared/utils/like';
import {
  CreatePaymentGatewayDto,
  PaymentGatewayDto,
  PaymentGatewayListQueryDto,
  PaymentGatewayOptionDto,
  UpdatePaymentGatewayDto,
} from '../dtos/payment-gateway.dto';

/** "bKash Merchant" becomes "bkash-merchant". */
export function slugify(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 200);
}

@Injectable()
export class AdminPaymentGatewayService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly uploads: UploadService,
  ) {}

  async list(
    query: PaymentGatewayListQueryDto,
  ): Promise<Paginated<PaymentGatewayDto>> {
    const { page, limit, search, isActive } = query;
    const qb = this.db.paymentGatewayRepository.createQueryBuilder('g');
    if (isActive !== undefined) {
      qb.andWhere('g.isActive = :isActive', { isActive });
    }
    if (search) {
      qb.andWhere('(g.name ILIKE :q OR g.slug ILIKE :q)', {
        q: `%${escapeLike(search)}%`,
      });
    }
    const [rows, total] = await qb
      .orderBy('g.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    const items = await Promise.all(rows.map((r) => this.toDto(r)));
    return paginated(items, total, page, limit);
  }

  options(): Promise<PaymentGatewayOptionDto[]> {
    return this.db.paymentGatewayRepository.find({
      select: { id: true, name: true },
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async get(id: number, manager?: EntityManager): Promise<PaymentGatewayDto> {
    const row = await (manager ?? this.db.manager)
      .getRepository(PaymentGateway)
      .findOne({ where: { id } });
    if (!row) throw new NotFoundException('Payment gateway not found');
    return this.toDto(row);
  }

  create(
    dto: CreatePaymentGatewayDto,
    actor: AuthActor,
  ): Promise<PaymentGatewayDto> {
    return this.db.transaction(async (manager) => {
      await this.assertNameFree(dto.name, manager);
      const repo = manager.getRepository(PaymentGateway);
      const row = await repo.save(
        repo.create({ ...dto, slug: await this.freeSlug(dto.name, manager) }),
      );
      await this.log(manager, actor, 'create', row.id, {
        ...dto,
        slug: row.slug,
      });
      return this.get(row.id, manager);
    });
  }

  update(
    id: number,
    dto: UpdatePaymentGatewayDto,
    actor: AuthActor,
  ): Promise<PaymentGatewayDto> {
    for (const key of ['name', 'isActive']) {
      if ((dto as Record<string, unknown>)[key] === null) {
        throw new BadRequestException(`${key} cannot be null`);
      }
    }
    return this.db.transaction(async (manager) => {
      const row = await this.lock(manager, id);
      if (dto.name !== undefined && dto.name !== row.name) {
        await this.assertNameFree(dto.name, manager, id);
      }
      if (Object.keys(dto).length) {
        await manager.getRepository(PaymentGateway).update(id, { ...dto });
      }
      await this.log(manager, actor, 'update', id, { ...dto });
      return this.get(id, manager);
    });
  }

  async remove(id: number, actor: AuthActor): Promise<void> {
    const icon = await this.db.transaction(async (manager) => {
      const row = await this.lock(manager, id);
      await manager.getRepository(PaymentGateway).delete(id);
      await this.log(manager, actor, 'delete', id, { name: row.name });
      return row.iconPath;
    });
    await this.uploads.remove(icon);
  }

  async setIcon(
    id: number,
    file: UploadedImage | undefined,
    actor: AuthActor,
  ): Promise<PaymentGatewayDto> {
    await this.get(id);
    await this.uploads.replaceImage(file, 'paymentGatewayIcon', (stored) =>
      this.saveIcon(id, stored, actor),
    );
    return this.get(id);
  }

  async removeIcon(id: number, actor: AuthActor): Promise<PaymentGatewayDto> {
    await this.uploads.remove(await this.saveIcon(id, null, actor));
    return this.get(id);
  }

  /** Returns the replaced file's path. */
  private saveIcon(
    id: number,
    stored: { path: string; url: string } | null,
    actor: AuthActor,
  ): Promise<string | null> {
    return this.db.transaction(async (manager) => {
      const row = await this.lock(manager, id);
      await manager.getRepository(PaymentGateway).update(id, {
        iconPath: stored?.path ?? null,
        iconUrl: stored?.url ?? null,
      });
      await this.log(manager, actor, 'icon', id, {
        iconPath: stored?.path ?? null,
      });
      return row.iconPath;
    });
  }

  private async lock(manager: EntityManager, id: number) {
    const row = await manager.getRepository(PaymentGateway).findOne({
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!row) throw new NotFoundException('Payment gateway not found');
    return row;
  }

  /** Names are unique whatever the capital letters. */
  private async assertNameFree(
    name: string,
    manager: EntityManager,
    exceptId?: number,
  ): Promise<void> {
    const existing = await manager
      .getRepository(PaymentGateway)
      .createQueryBuilder('g')
      .where('LOWER(g.name) = LOWER(:name)', { name })
      .getOne();
    if (existing && existing.id !== exceptId) {
      throw new ConflictException(`Payment gateway "${name}" already exists`);
    }
  }

  /** The slug of the name; "-2", "-3"... when another gateway has it. */
  private async freeSlug(
    name: string,
    manager: EntityManager,
  ): Promise<string> {
    const base = slugify(name) || 'gateway';
    const repo = manager.getRepository(PaymentGateway);
    for (let n = 1; ; n++) {
      const slug = n === 1 ? base : `${base}-${n}`;
      if (!(await repo.exists({ where: { slug }, withDeleted: true }))) {
        return slug;
      }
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
        action: `payment-gateway.${action}`,
        entityType: 'payment_gateway',
        entityId: id,
        changes,
      },
      manager,
    );
  }

  private async toDto(g: PaymentGateway): Promise<PaymentGatewayDto> {
    return {
      id: g.id,
      name: g.name,
      slug: g.slug,
      iconPath: g.iconPath,
      iconUrl: await this.uploads.url(g.iconPath, g.iconUrl),
      description: g.description,
      isActive: g.isActive,
      createdAt: g.createdAt,
      updatedAt: g.updatedAt,
      creatorName: g.creatorName,
      updaterName: g.updaterName,
    };
  }
}
