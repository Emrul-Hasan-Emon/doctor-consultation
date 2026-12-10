import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { AdminUser, UserAccount } from '../../../database/entities';
import { AdminRole, UserType } from '../../../database/enums';
import { AccountService } from '../../auth/services/account.service';
import { AuthCoreService } from '../../auth/services/auth-core.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { AuditService } from '../../shared/audit/audit.service';
import { paginated, Paginated } from '../../shared/dto/paginated';
import { escapeLike } from '../../shared/utils/like';
import {
  AdminUserDto,
  AdminUserListQueryDto,
  CreateAdminUserDto,
  UpdateAdminUserDto,
} from '../dtos/admin-user.dto';

const ENTITY = 'admin_user';

/** Admin accounts: who can sign in to the admin portal, and with what role. */
@Injectable()
export class AdminUserService {
  constructor(
    private readonly db: DatabaseService,
    private readonly accounts: AccountService,
    private readonly authCore: AuthCoreService,
    private readonly audit: AuditService,
  ) {}

  async list(query: AdminUserListQueryDto): Promise<Paginated<AdminUserDto>> {
    const { page, limit, search, role, isActive } = query;
    const qb = this.db.adminUserRepository
      .createQueryBuilder('a')
      .innerJoinAndSelect('a.account', 'acc');
    if (role) qb.andWhere('a.role = :role', { role });
    if (isActive !== undefined)
      qb.andWhere('acc.isActive = :isActive', { isActive });
    if (search) {
      qb.andWhere(
        `(a.firstName ILIKE :q OR a.lastName ILIKE :q OR acc.mobile ILIKE :q OR acc.email ILIKE :q)`,
        { q: `%${escapeLike(search)}%` },
      );
    }
    const [rows, total] = await qb
      .orderBy('a.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return paginated(
      rows.map((r) => this.toDto(r)),
      total,
      page,
      limit,
    );
  }

  async get(id: number): Promise<AdminUserDto> {
    return this.toDto(await this.load(id));
  }

  create(dto: CreateAdminUserDto, actor: AuthActor): Promise<AdminUserDto> {
    return this.db.transaction(async (manager) => {
      const account = await this.accounts.create(manager, {
        type: UserType.ADMIN,
        mobile: dto.mobile,
        email: dto.email,
        password: dto.password,
      });
      await manager
        .getRepository(UserAccount)
        .update(account.id, { isMobileVerified: true });
      const repo = manager.getRepository(AdminUser);
      const row = await repo.save(
        repo.create({
          accountId: account.id,
          firstName: dto.firstName.trim(),
          lastName: dto.lastName?.trim() || null,
          role: dto.role,
        }),
      );
      await this.audit.log(
        actor,
        {
          action: `${ENTITY}.create`,
          entityType: ENTITY,
          entityId: row.id,
          changes: {
            firstName: row.firstName,
            lastName: row.lastName,
            mobile: account.mobile,
            email: account.email,
            role: row.role,
          },
        },
        manager,
      );
      return this.toDto({ ...row, account });
    });
  }

  update(
    id: number,
    dto: UpdateAdminUserDto,
    actor: AuthActor,
  ): Promise<AdminUserDto> {
    return this.db
      .transaction(async (manager) => {
        const row = await this.load(id, manager);
        const losesPower =
          row.role === AdminRole.SUPER_ADMIN &&
          row.account.isActive &&
          (dto.role === AdminRole.ADMIN || dto.isActive === false);
        if (losesPower) this.assertNotYourself(row, actor);
        if (losesPower) await this.assertAnotherSuperAdmin(row, manager);

        if (dto.mobile !== undefined || dto.email !== undefined) {
          await this.accounts.updateContact(
            manager,
            row.accountId,
            UserType.ADMIN,
            { mobile: dto.mobile, email: dto.email },
          );
        }
        const profile: Partial<AdminUser> = {};
        if (dto.firstName !== undefined)
          profile.firstName = dto.firstName.trim();
        if (dto.lastName !== undefined)
          profile.lastName = dto.lastName?.trim() || null;
        if (dto.role !== undefined) profile.role = dto.role;
        if (Object.keys(profile).length)
          await manager.getRepository(AdminUser).update(row.id, profile);
        await this.audit.log(
          actor,
          {
            action: `${ENTITY}.update`,
            entityType: ENTITY,
            entityId: id,
            changes: { ...dto },
          },
          manager,
        );
      })
      .then(async () => {
        // Switching an account off or on also ends or restores its sessions.
        if (dto.isActive !== undefined) {
          const { accountId } = await this.load(id);
          await this.accounts.setActive(accountId, dto.isActive);
        }
        return this.get(id);
      });
  }

  async resetPassword(
    id: number,
    password: string,
    actor: AuthActor,
  ): Promise<void> {
    const row = await this.load(id);
    await this.accounts.setPassword(row.accountId, password);
    await this.audit.log(actor, {
      action: `${ENTITY}.reset_password`,
      entityType: ENTITY,
      entityId: id,
    });
  }

  async remove(id: number, actor: AuthActor): Promise<void> {
    const accountId = await this.db.transaction(async (manager) => {
      const row = await this.load(id, manager);
      this.assertNotYourself(row, actor);
      if (row.role === AdminRole.SUPER_ADMIN && row.account.isActive) {
        await this.assertAnotherSuperAdmin(row, manager);
      }
      await manager.getRepository(AdminUser).softDelete(row.id);
      await manager.getRepository(UserAccount).softDelete(row.accountId);
      await this.audit.log(
        actor,
        { action: `${ENTITY}.delete`, entityType: ENTITY, entityId: id },
        manager,
      );
      return row.accountId;
    });
    // After the commit: it writes the account row this transaction had locked.
    await this.authCore.revokeAllSessions(accountId);
  }

  private async load(
    id: number,
    manager?: EntityManager,
  ): Promise<AdminUser & { account: UserAccount }> {
    const repo = manager
      ? manager.getRepository(AdminUser)
      : this.db.adminUserRepository;
    const row = await repo.findOne({
      where: { id },
      relations: { account: true },
    });
    if (!row) throw new NotFoundException('Admin not found');
    return row;
  }

  /** You cannot lock yourself out or lower your own role. */
  private assertNotYourself(row: AdminUser, actor: AuthActor) {
    if (row.id === actor.profileId) {
      throw new BadRequestException(
        'You cannot switch off, demote or delete your own account',
      );
    }
  }

  /** There must always be someone who can manage admins. */
  private async assertAnotherSuperAdmin(
    row: AdminUser,
    manager: EntityManager,
  ) {
    const others = await manager
      .getRepository(AdminUser)
      .createQueryBuilder('a')
      .innerJoin('a.account', 'acc')
      .where('a.role = :role', { role: AdminRole.SUPER_ADMIN })
      .andWhere('acc.isActive = true')
      .andWhere('a.id <> :id', { id: row.id })
      .getCount();
    if (others === 0) {
      throw new ConflictException(
        'There must be at least one active super admin',
      );
    }
  }

  private toDto(row: AdminUser & { account: UserAccount }): AdminUserDto {
    return {
      id: row.id,
      firstName: row.firstName,
      lastName: row.lastName,
      name: [row.firstName, row.lastName].filter(Boolean).join(' '),
      mobile: row.account.mobile,
      email: row.account.email,
      role: row.role,
      isActive: row.account.isActive,
      lastLoginAt: row.account.lastLoginAt,
      createdAt: row.createdAt,
    };
  }
}
