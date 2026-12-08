import { Injectable, NotFoundException } from '@nestjs/common';
import { Brackets, EntityManager } from 'typeorm';
import { GeoCommonService } from '../../geo/services/geo-common.service';
import { UploadService } from '../../shared/upload/upload.service';
import type {
  StoredFile,
  UploadedImage,
} from '../../shared/upload/upload.service';
import { RefDto } from '../../shared/dto/ref.dto';
import { AuditService } from '../../shared/audit/audit.service';
import { Paginated, paginated } from '../../shared/dto/paginated';
import type { AuthActor } from '../../auth/types/auth-actor';
import { escapeLike } from '../../shared/utils/like';
import { DatabaseService } from '../../../database/database.service';
import {
  Area,
  District,
  Division,
  Doctor,
  DoctorStaff,
  StaffMedia,
  SubArea,
  UserAccount,
} from '../../../database/entities';
import { StaffMediaType, UserType } from '../../../database/enums';
import { AccountService } from '../../auth/services/account.service';
import { assertNotNull, pickDefined } from '../../shared/utils/pick-defined';
import {
  CreateDoctorStaffDto,
  DoctorStaffListQueryDto,
  DoctorStaffResponseDto,
  StaffAddressDto,
  StaffMediaResponseDto,
  UpdateDoctorStaffDto,
} from '../dtos/admin-doctor-staff.dto';

const PROFILE_FIELDS = [
  'name',
  'nameBN',
  'presentDivisionId',
  'presentDistrictId',
  'presentAreaId',
  'presentSubAreaId',
  'presentAddress',
  'permanentDivisionId',
  'permanentDistrictId',
  'permanentAreaId',
  'permanentSubAreaId',
  'permanentAddress',
] as const;

const ADDRESSES = [
  { prefix: 'present', label: 'Present address' },
  { prefix: 'permanent', label: 'Permanent address' },
] as const;
type Prefix = (typeof ADDRESSES)[number]['prefix'];

const IMAGES = {
  profilePic: { folder: 'staff', visibility: 'public' },
  signature: { folder: 'staff-signature', visibility: 'private' },
} as const;
export type StaffImageKind = keyof typeof IMAGES;

/** The national ID must be on file, both sides. The rest is optional. */
const REQUIRED_DOCUMENTS = [
  StaffMediaType.NID_FRONT,
  StaffMediaType.NID_BACK,
] as const;
/** One of these at a time; a new upload replaces the old one. */
const SINGLE = new Set<StaffMediaType>([
  StaffMediaType.NID_FRONT,
  StaffMediaType.NID_BACK,
]);

const addressOf = (s: Partial<DoctorStaff>, prefix: Prefix) => ({
  divisionId: s[`${prefix}DivisionId`] ?? null,
  districtId: s[`${prefix}DistrictId`] ?? null,
  areaId: s[`${prefix}AreaId`] ?? null,
  subAreaId: s[`${prefix}SubAreaId`] ?? null,
});

/** Staff accounts, shared by admin and the doctor who employs them. */
@Injectable()
export class DoctorStaffCommonService {
  constructor(
    private readonly db: DatabaseService,
    private readonly accounts: AccountService,
    private readonly audit: AuditService,
    private readonly geo: GeoCommonService,
    private readonly uploads: UploadService,
  ) {}

  async list(
    query: DoctorStaffListQueryDto,
  ): Promise<Paginated<DoctorStaffResponseDto>> {
    const qb = this.db.doctorStaffRepository
      .createQueryBuilder('s')
      .innerJoinAndSelect('s.account', 'a')
      .innerJoinAndSelect('s.doctor', 'd')
      .leftJoinAndSelect('s.media', 'm');
    if (query.doctorId !== undefined)
      qb.andWhere('s.doctorId = :doctorId', { doctorId: query.doctorId });
    if (query.isActive !== undefined)
      qb.andWhere('s.isActive = :active', { active: query.isActive });
    if (query.search?.trim()) {
      const like = `%${escapeLike(query.search.trim())}%`;
      qb.andWhere(
        new Brackets((w) => {
          w.where('s.name ILIKE :like')
            .orWhere('s.nameBN ILIKE :like')
            .orWhere('a.mobile ILIKE :like')
            .orWhere('a.email ILIKE :like');
        }),
      ).setParameter('like', like);
    }
    const [rows, total] = await qb
      .orderBy('s.id', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();
    return paginated(
      await Promise.all(rows.map((s) => this.toResource(s))),
      total,
      query.page,
      query.limit,
    );
  }

  /** With `ownerId`, only that doctor's staff exist. */
  async get(id: number, ownerId?: number): Promise<DoctorStaffResponseDto> {
    const staff = await this.db.doctorStaffRepository.findOne({
      where: { id, ...(ownerId ? { doctorId: ownerId } : {}) },
      relations: { account: true, doctor: true, media: true },
    });
    if (!staff) throw new NotFoundException('Doctor staff not found');
    return this.toResource(staff);
  }

  async create(
    dto: CreateDoctorStaffDto,
    actor: AuthActor,
  ): Promise<DoctorStaffResponseDto> {
    const id = await this.db.transaction(async (manager) => {
      const doctor = await manager.getRepository(Doctor).exists({
        where: { id: dto.doctorId },
      });
      if (!doctor) throw new NotFoundException('Doctor not found');
      const account = await this.accounts.create(manager, {
        type: UserType.DOCTOR_STAFF,
        mobile: dto.mobile,
        email: dto.email,
        password: dto.password,
      });
      const repo = manager.getRepository(DoctorStaff);
      const profile = pickDefined(dto, PROFILE_FIELDS);
      await this.assertAddresses(manager, profile, null);
      const staff = await repo.save(
        repo.create({
          ...profile,
          accountId: account.id,
          doctorId: dto.doctorId,
        }),
      );
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_STAFF_CREATE',
          entityType: 'DoctorStaff',
          entityId: staff.id,
          changes: {
            doctorId: dto.doctorId,
            name: dto.name,
            nameBN: dto.nameBN ?? null,
            mobile: account.mobile,
            email: account.email,
          },
          onBehalfOfDoctorId: dto.doctorId,
        },
        manager,
      );
      return staff.id;
    });
    return this.get(id);
  }

  async update(
    id: number,
    dto: UpdateDoctorStaffDto,
    actor: AuthActor,
    ownerId?: number,
  ): Promise<DoctorStaffResponseDto> {
    assertNotNull(dto, ['name', 'mobile', 'isActive']);
    const accountId = await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(DoctorStaff);
      const staff = await repo.findOne({
        where: { id, ...(ownerId ? { doctorId: ownerId } : {}) },
      });
      if (!staff) throw new NotFoundException('Doctor staff not found');
      if (dto.mobile !== undefined || dto.email !== undefined) {
        await this.accounts.updateContact(
          manager,
          staff.accountId,
          UserType.DOCTOR_STAFF,
          { mobile: dto.mobile, email: dto.email },
        );
      }
      const patch: Partial<DoctorStaff> = pickDefined(dto, PROFILE_FIELDS);
      await this.assertAddresses(manager, patch, staff);
      if (dto.isActive !== undefined) patch.isActive = dto.isActive;
      if (Object.keys(patch).length) await repo.update(id, patch);
      await this.audit.log(
        actor,
        {
          action:
            dto.isActive !== undefined
              ? 'DOCTOR_STAFF_UPDATE_STATUS'
              : 'DOCTOR_STAFF_UPDATE',
          entityType: 'DoctorStaff',
          entityId: id,
          changes: { ...dto },
          onBehalfOfDoctorId: staff.doctorId,
        },
        manager,
      );
      return staff.accountId;
    });
    if (dto.isActive !== undefined)
      await this.accounts.setActive(accountId, dto.isActive);
    return this.get(id);
  }

  async resetPassword(
    id: number,
    password: string,
    actor: AuthActor,
    ownerId?: number,
  ): Promise<void> {
    const staff = await this.db.doctorStaffRepository.findOne({
      where: { id, ...(ownerId ? { doctorId: ownerId } : {}) },
      select: { id: true, accountId: true, doctorId: true },
    });
    if (!staff) throw new NotFoundException('Doctor staff not found');
    await this.accounts.setPassword(staff.accountId, password);
    await this.audit.log(actor, {
      action: 'DOCTOR_STAFF_RESET_PASSWORD',
      entityType: 'DoctorStaff',
      entityId: id,
      onBehalfOfDoctorId: staff.doctorId,
    });
  }

  /** Ends their access and frees the mobile number. History keeps the row. */
  async remove(id: number, actor: AuthActor, ownerId?: number): Promise<void> {
    const accountId = await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(DoctorStaff);
      const staff = await repo.findOne({
        where: { id, ...(ownerId ? { doctorId: ownerId } : {}) },
        lock: { mode: 'pessimistic_write' },
      });
      if (!staff) throw new NotFoundException('Doctor staff not found');
      await repo.softDelete(id);
      await manager.getRepository(UserAccount).softDelete(staff.accountId);
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_STAFF_DELETE',
          entityType: 'DoctorStaff',
          entityId: id,
          onBehalfOfDoctorId: staff.doctorId,
        },
        manager,
      );
      return staff.accountId;
    });
    await this.accounts.setActive(accountId, false);
  }

  /** Replaces the photo or the signature. */
  async setImage(
    id: number,
    kind: StaffImageKind,
    file: UploadedImage | undefined,
    actor: AuthActor,
    ownerId?: number,
  ): Promise<DoctorStaffResponseDto> {
    const { folder, visibility } = IMAGES[kind];
    await this.uploads.replaceImage(file, folder, visibility, (stored) =>
      this.saveImage(id, kind, stored, actor, ownerId),
    );
    return this.get(id, ownerId);
  }

  async removeImage(
    id: number,
    kind: StaffImageKind,
    actor: AuthActor,
    ownerId?: number,
  ): Promise<DoctorStaffResponseDto> {
    await this.uploads.remove(
      await this.saveImage(id, kind, null, actor, ownerId),
    );
    return this.get(id, ownerId);
  }

  private saveImage(
    id: number,
    kind: StaffImageKind,
    stored: StoredFile | null,
    actor: AuthActor,
    ownerId?: number,
  ): Promise<string | null> {
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(DoctorStaff);
      const staff = await repo.findOne({
        where: { id, ...(ownerId ? { doctorId: ownerId } : {}) },
        lock: { mode: 'pessimistic_write' },
      });
      if (!staff) throw new NotFoundException('Doctor staff not found');
      const previous = staff[`${kind}Path`];
      await repo.update(id, {
        [`${kind}Path`]: stored?.path ?? null,
        [`${kind}Url`]: stored?.url ?? null,
      });
      await this.audit.log(
        actor,
        {
          action: `DOCTOR_STAFF_${stored ? 'SET' : 'REMOVE'}_${kind.toUpperCase()}`,
          entityType: 'DoctorStaff',
          entityId: id,
          onBehalfOfDoctorId: staff.doctorId,
        },
        manager,
      );
      return previous;
    });
  }

  /** Adds a document. A national ID side is replaced, others pile up. */
  async addMedia(
    id: number,
    type: StaffMediaType,
    file: UploadedImage | undefined,
    fileName: string | undefined,
    actor: AuthActor,
    ownerId?: number,
  ): Promise<DoctorStaffResponseDto> {
    const staff = await this.db.doctorStaffRepository.findOne({
      where: { id, ...(ownerId ? { doctorId: ownerId } : {}) },
      select: { id: true, doctorId: true },
    });
    if (!staff) throw new NotFoundException('Doctor staff not found');
    const stored = await this.uploads.saveDocument(file, 'staff-media');
    let replaced: string[] = [];
    try {
      replaced = await this.db.transaction(async (manager) => {
        const repo = manager.getRepository(StaffMedia);
        const old = SINGLE.has(type)
          ? await repo.find({ where: { staffId: id, type } })
          : [];
        if (old.length) await repo.softRemove(old);
        const row = await repo.save(
          repo.create({
            staffId: id,
            type,
            mediaType: stored.media.kind,
            mediaPath: stored.path,
            mediaUrl: stored.url,
            fileName: fileName?.slice(0, 255) ?? null,
          }),
        );
        await this.audit.log(
          actor,
          {
            action: 'DOCTOR_STAFF_ADD_MEDIA',
            entityType: 'DoctorStaff',
            entityId: id,
            changes: { mediaId: row.id, type },
            onBehalfOfDoctorId: staff.doctorId,
          },
          manager,
        );
        return old.map((o) => o.mediaPath);
      });
    } catch (error) {
      await this.uploads.remove(stored.path);
      throw error;
    }
    for (const path of replaced) await this.uploads.remove(path);
    return this.get(id, ownerId);
  }

  async removeMedia(
    id: number,
    mediaId: number,
    actor: AuthActor,
    ownerId?: number,
  ): Promise<DoctorStaffResponseDto> {
    const path = await this.db.transaction(async (manager) => {
      const staff = await manager.getRepository(DoctorStaff).findOne({
        where: { id, ...(ownerId ? { doctorId: ownerId } : {}) },
        select: { id: true, doctorId: true },
      });
      if (!staff) throw new NotFoundException('Doctor staff not found');
      const repo = manager.getRepository(StaffMedia);
      const row = await repo.findOne({ where: { id: mediaId, staffId: id } });
      if (!row) throw new NotFoundException('Document not found');
      await repo.softRemove(row);
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_STAFF_REMOVE_MEDIA',
          entityType: 'DoctorStaff',
          entityId: id,
          changes: { mediaId, type: row.type },
          onBehalfOfDoctorId: staff.doctorId,
        },
        manager,
      );
      return row.mediaPath;
    });
    await this.uploads.remove(path);
    return this.get(id, ownerId);
  }

  /** Ids must exist and fit together, checked as they will be saved. */
  private async assertAddresses(
    manager: EntityManager,
    patch: Partial<DoctorStaff>,
    current: DoctorStaff | null,
  ) {
    for (const { prefix, label } of ADDRESSES) {
      const touched = Object.keys(patch).some(
        (k) => k.startsWith(prefix) && k.endsWith('Id'),
      );
      if (!touched) continue;
      await this.geo.assertSelection(
        manager,
        addressOf({ ...current, ...patch }, prefix),
        label,
      );
    }
  }

  private async toAddress(
    s: DoctorStaff,
    prefix: Prefix,
  ): Promise<StaffAddressDto> {
    const ids = addressOf(s, prefix);
    const find = async (
      entity: typeof Division | typeof District | typeof Area | typeof SubArea,
      id: number | null,
    ): Promise<RefDto | null> => {
      if (!id) return null;
      const row = await this.db.manager
        .getRepository<RefDto>(entity)
        .findOne({ where: { id } });
      return row ? { id: row.id, name: row.name, nameBN: row.nameBN } : null;
    };
    const [division, district, area, subArea] = await Promise.all([
      find(Division, ids.divisionId),
      find(District, ids.districtId),
      find(Area, ids.areaId),
      find(SubArea, ids.subAreaId),
    ]);
    return {
      ...ids,
      address: s[`${prefix}Address`],
      division,
      district,
      area,
      subArea,
    };
  }

  private async toResource(s: DoctorStaff): Promise<DoctorStaffResponseDto> {
    const media: StaffMediaResponseDto[] = await Promise.all(
      (s.media ?? [])
        .slice()
        .sort((a, b) => a.id - b.id)
        .map(async (m) => ({
          id: m.id,
          type: m.type,
          mediaType: m.mediaType,
          fileName: m.fileName,
          url: await this.uploads.url(m.mediaPath, m.mediaUrl),
          createdAt: m.createdAt,
        })),
    );
    const have = new Set(media.map((m) => m.type));
    const [present, permanent, signatureUrl] = await Promise.all([
      this.toAddress(s, 'present'),
      this.toAddress(s, 'permanent'),
      this.uploads.url(s.signaturePath, s.signatureUrl),
    ]);
    return {
      id: s.id,
      accountId: s.accountId,
      doctorId: s.doctorId,
      doctor: { id: s.doctor.id, name: s.doctor.name, nameBN: s.doctor.nameBN },
      name: s.name,
      nameBN: s.nameBN,
      mobile: s.account.mobile,
      email: s.account.email,
      isActive: s.isActive,
      createdAt: s.createdAt,
      profilePicUrl: s.profilePicUrl,
      signatureUrl,
      present,
      permanent,
      media,
      missingDocuments: REQUIRED_DOCUMENTS.filter((t) => !have.has(t)),
    };
  }
}
