import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Brackets,
  EntityManager,
  ObjectLiteral,
  SelectQueryBuilder,
} from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import {
  Area,
  Degree,
  District,
  Division,
  Doctor,
  Hospital,
  Speciality,
  SubArea,
  UserAccount,
  Chamber,
  DoctorStaff,
  DoctorPatient,
} from '../../../database/entities';
import { DoctorStatus, UserType } from '../../../database/enums';
import { AccountService } from '../../auth/services/account.service';
import type { AuthActor } from '../../auth/types/auth-actor';
import { GeoCommonService } from '../../geo/services/geo-common.service';
import { AuditService } from '../../shared/audit/audit.service';
import { toAuditInfo } from '../../shared/dto/audit-info.dto';
import { Paginated, paginated } from '../../shared/dto/paginated';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { RefDto, toRef } from '../../shared/dto/ref.dto';
import {
  UploadedImage,
  UploadService,
} from '../../shared/upload/upload.service';
import { isValidDate } from '../../shared/utils/date';
import { assertIds, refLookup } from '../../shared/utils/id-list';
import { escapeLike } from '../../shared/utils/like';
import { assertNotNull, pickDefined } from '../../shared/utils/pick-defined';
import {
  CreateDoctorDto,
  DoctorAddressDto,
  DoctorListItemDto,
  DoctorListQueryDto,
  DoctorOptionDto,
  DoctorOptionsQueryDto,
  DoctorPatientItemDto,
  DoctorResponseDto,
  UpdateDoctorDto,
} from '../dtos/admin-doctor.dto';
import { todayDhaka } from '../../shared/utils/date';
import { canSignIn } from '../utils/doctor-status';
import { DoctorCommonService, ImageKind } from './doctor-common.service';

const PROFILE_FIELDS = [
  'name',
  'nameBN',
  'specialityIds',
  'degreeIds',
  'hospitalIds',
  'status',
  'isActive',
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
  'experience',
  'bmdcCode',
  'bmdcExpiryDate',
  'workingAt',
  'workingAtBN',
  'biography',
  'biographyBN',
  'consultationDurationMinutes',
  'defaultFollowUpDays',
  'fee',
  'followupFee',
  'commission',
  'followupCommission',
  'isVisible',
  'workDays',
] as const;

const NOT_NULL = [
  'name',
  'mobile',
  'specialityIds',
  'degreeIds',
  'hospitalIds',
  'status',
  'isActive',
  'consultationDurationMinutes',
  'fee',
  'followupFee',
  'followupCommission',
  'isVisible',
] as const;

const ID_LISTS = [
  { key: 'specialityIds', entity: Speciality, label: 'Speciality' },
  { key: 'degreeIds', entity: Degree, label: 'Degree' },
  { key: 'hospitalIds', entity: Hospital, label: 'Hospital' },
] as const;

const ADDRESSES = [
  { prefix: 'present', label: 'Present address' },
  { prefix: 'permanent', label: 'Permanent address' },
] as const;

type Prefix = (typeof ADDRESSES)[number]['prefix'];

interface Counts {
  patientCount: number;
  staffCount: number;
  chamberCount: number;
}

const addressOf = (d: Partial<Doctor>, prefix: Prefix) => ({
  divisionId: d[`${prefix}DivisionId`] ?? null,
  districtId: d[`${prefix}DistrictId`] ?? null,
  areaId: d[`${prefix}AreaId`] ?? null,
  subAreaId: d[`${prefix}SubAreaId`] ?? null,
});

@Injectable()
export class AdminDoctorService {
  constructor(
    private readonly db: DatabaseService,
    private readonly accounts: AccountService,
    private readonly audit: AuditService,
    private readonly geo: GeoCommonService,
    private readonly uploads: UploadService,
    private readonly common: DoctorCommonService,
  ) {}

  async list(query: DoctorListQueryDto): Promise<Paginated<DoctorListItemDto>> {
    const qb = this.db.doctorRepository
      .createQueryBuilder('d')
      .innerJoinAndSelect('d.account', 'a');
    if (query.search) {
      const like = `%${escapeLike(query.search.trim())}%`;
      qb.andWhere(
        new Brackets((w) => {
          w.where('d.name ILIKE :like')
            .orWhere('d.nameBN ILIKE :like')
            .orWhere('a.mobile ILIKE :like')
            .orWhere('a.email ILIKE :like')
            .orWhere('d.bmdcCode ILIKE :like');
        }),
      ).setParameter('like', like);
    }
    for (const [key, column] of [
      ['specialityId', 'specialityIds'],
      ['degreeId', 'degreeIds'],
      ['hospitalId', 'hospitalIds'],
    ] as const) {
      if (query[key] !== undefined) {
        qb.andWhere(`d.${column} @> ARRAY[:${key}]::int[]`, {
          [key]: query[key],
        });
      }
    }
    if (query.status) {
      qb.andWhere('d.status = :status', { status: query.status });
    }
    if (query.isActive !== undefined) {
      qb.andWhere('d.isActive = :active', { active: query.isActive });
    }
    const [rows, total] = await qb
      .orderBy('d.id', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();
    return paginated(
      await this.toListItems(rows),
      total,
      query.page,
      query.limit,
    );
  }

  async options(query: DoctorOptionsQueryDto): Promise<DoctorOptionDto[]> {
    const qb = this.db.doctorRepository
      .createQueryBuilder('d')
      .where('d.isActive = true');
    if (query.search?.trim()) {
      const like = `%${escapeLike(query.search.trim())}%`;
      qb.andWhere(
        new Brackets((w) => {
          w.where('d.name ILIKE :like').orWhere('d.nameBN ILIKE :like');
        }),
      ).setParameter('like', like);
    }
    const rows = await qb
      .orderBy('d.name', 'ASC')
      .addOrderBy('d.id')
      .take(50)
      .getMany();
    const specialities = await refLookup(
      this.db.manager,
      Speciality,
      rows.flatMap((d) => d.specialityIds.slice(0, 1)),
    );
    return rows.map((d) => ({
      id: d.id,
      name: d.name,
      nameBN: d.nameBN,
      specialityName:
        specialities(d.specialityIds.slice(0, 1))[0]?.name ?? null,
    }));
  }

  async get(id: number): Promise<DoctorResponseDto> {
    const doctor = await this.db.doctorRepository.findOne({
      where: { id },
      relations: { account: true },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    const [item] = await this.toListItems([doctor]);
    const [present, permanent] = await Promise.all([
      this.toAddress(doctor, 'present'),
      this.toAddress(doctor, 'permanent'),
    ]);
    return {
      ...item,
      accessKey: doctor.accessKey,
      signaturePath: doctor.signaturePath,
      signatureUrl: await this.uploads.url(
        doctor.signaturePath,
        doctor.signatureUrl,
      ),
      workingAtBN: doctor.workingAtBN,
      biography: doctor.biography,
      biographyBN: doctor.biographyBN,
      present,
      permanent,
    };
  }

  async regenerateAccessKey(id: number, actor: AuthActor) {
    return { accessKey: await this.common.regenerateAccessKey(id, actor) };
  }

  async create(
    dto: CreateDoctorDto,
    actor: AuthActor,
  ): Promise<DoctorResponseDto> {
    const bmdcCode = dto.bmdcCode?.trim() || null;
    this.assertDate(dto.bmdcExpiryDate);
    const id = await this.db.transaction(async (manager) => {
      await this.assertReferences(manager, dto, null);
      if (bmdcCode) await this.assertBmdcFree(manager, bmdcCode, null);
      const account = await this.accounts.create(manager, {
        type: UserType.DOCTOR,
        mobile: dto.mobile,
        email: dto.email,
        password: dto.password,
      });
      const repo = manager.getRepository(Doctor);
      const doctor = await repo.save(
        repo.create({
          accountId: account.id,
          ...pickDefined(dto, PROFILE_FIELDS),
          bmdcCode,
          accessKey: await this.common.newAccessKey(manager),
        }),
      );
      const signIn = canSignIn({
        isActive: dto.isActive ?? true,
        status: dto.status ?? DoctorStatus.PENDING,
      });
      if (!signIn) {
        await manager
          .getRepository(UserAccount)
          .update(account.id, { isActive: false });
      }
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_CREATE',
          entityType: 'Doctor',
          entityId: doctor.id,
          changes: {
            ...pickDefined(dto, PROFILE_FIELDS),
            mobile: account.mobile,
            email: account.email,
          },
        },
        manager,
      );
      return doctor.id;
    });
    return this.get(id);
  }

  async update(
    id: number,
    dto: UpdateDoctorDto,
    actor: AuthActor,
  ): Promise<DoctorResponseDto> {
    assertNotNull(dto, NOT_NULL);
    this.assertDate(dto.bmdcExpiryDate);
    const signInChange = await this.db.transaction(async (manager) => {
      const doctor = await manager.getRepository(Doctor).findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!doctor) throw new NotFoundException('Doctor not found');
      await this.assertReferences(manager, dto, doctor);
      const patch: Partial<Doctor> = pickDefined(dto, PROFILE_FIELDS);
      if (dto.bmdcCode !== undefined) {
        patch.bmdcCode = dto.bmdcCode?.trim() || null;
        if (patch.bmdcCode) {
          await this.assertBmdcFree(manager, patch.bmdcCode, id);
        }
      }
      if (dto.mobile !== undefined || dto.email !== undefined) {
        await this.accounts.updateContact(
          manager,
          doctor.accountId,
          UserType.DOCTOR,
          { mobile: dto.mobile, email: dto.email },
        );
      }
      if (Object.keys(patch).length) {
        await manager.getRepository(Doctor).update(id, patch);
      }
      await this.audit.log(
        actor,
        {
          action:
            dto.isActive !== undefined || dto.status !== undefined
              ? 'DOCTOR_UPDATE_STATUS'
              : 'DOCTOR_UPDATE',
          entityType: 'Doctor',
          entityId: id,
          changes: { ...dto },
          onBehalfOfDoctorId: id,
        },
        manager,
      );
      const before = canSignIn(doctor);
      const after = canSignIn({ ...doctor, ...patch });
      return before === after
        ? null
        : { accountId: doctor.accountId, allowed: after };
    });
    // Ends or restores sign-in when status or isActive changes it.
    if (signInChange) {
      await this.accounts.setActive(
        signInChange.accountId,
        signInChange.allowed,
      );
    }
    return this.get(id);
  }

  /**
   * Soft delete: appointments and prescriptions keep naming the doctor.
   * Refused while someone is still counting on them.
   */
  async remove(id: number, actor: AuthActor): Promise<void> {
    const accounts = await this.db.transaction(async (manager) => {
      // The same lock order as bookings and schedule changes.
      await manager.query('SELECT pg_advisory_xact_lock($1, $2)', [7301, id]);
      const doctor = await manager.getRepository(Doctor).findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!doctor) throw new NotFoundException('Doctor not found');

      const [upcoming] = await manager.query<{ count: number }[]>(
        `SELECT COUNT(*)::int AS count FROM "appointment"
          WHERE "doctorId" = $1 AND "status" IN ('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'ON_HOLD')
            AND "appointmentDate" >= $2 AND "deletedAt" IS NULL`,
        [id, todayDhaka()],
      );
      if (upcoming.count) {
        throw new ConflictException(
          `Doctor has ${upcoming.count} active appointment(s) from today onward; cancel or finish them first`,
        );
      }
      const [orphans] = await manager.query<{ count: number }[]>(
        `SELECT COUNT(*)::int AS count
           FROM "doctor_patient" dp
           JOIN "patient" p ON p."id" = dp."patientId" AND p."deletedAt" IS NULL
          WHERE dp."doctorId" = $1 AND dp."isActive"
            AND NOT EXISTS (
              SELECT 1 FROM "doctor_patient" o
               WHERE o."patientId" = dp."patientId" AND o."isActive"
                 AND o."doctorId" <> $1)`,
        [id],
      );
      if (orphans.count) {
        throw new ConflictException(
          `${orphans.count} patient(s) have no other doctor; link them to one first, or deactivate this doctor instead`,
        );
      }

      const staff = await manager
        .getRepository(DoctorStaff)
        .find({ where: { doctorId: id } });
      const accountIds = [doctor.accountId, ...staff.map((s) => s.accountId)];
      await manager
        .getRepository(DoctorPatient)
        .update(
          { doctorId: id, isActive: true },
          { isActive: false, deactivatedAt: new Date() },
        );
      await manager.getRepository(Chamber).softDelete({ doctorId: id });
      await manager.getRepository(DoctorStaff).softDelete({ doctorId: id });
      // The registration number is unique across all rows, so free it.
      await manager
        .getRepository(Doctor)
        .update(id, { bmdcCode: null, isActive: false });
      await manager.getRepository(Doctor).softDelete(id);
      await manager.getRepository(UserAccount).softDelete(accountIds);
      await this.audit.log(
        actor,
        {
          action: 'DOCTOR_DELETE',
          entityType: 'Doctor',
          entityId: id,
          changes: { name: doctor.name, bmdcCode: doctor.bmdcCode },
          onBehalfOfDoctorId: id,
        },
        manager,
      );
      return accountIds;
    });
    for (const accountId of accounts) {
      await this.accounts.setActive(accountId, false);
    }
  }

  async resetPassword(
    id: number,
    password: string,
    actor: AuthActor,
  ): Promise<void> {
    const doctor = await this.db.doctorRepository.findOne({
      where: { id },
      select: { id: true, accountId: true },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    await this.accounts.setPassword(doctor.accountId, password);
    await this.audit.log(actor, {
      action: 'DOCTOR_RESET_PASSWORD',
      entityType: 'Doctor',
      entityId: id,
      onBehalfOfDoctorId: id,
    });
  }

  async setImage(
    id: number,
    kind: ImageKind,
    file: UploadedImage | undefined,
    actor: AuthActor,
  ): Promise<DoctorResponseDto> {
    await this.assertExists(id);
    await this.common.setImage(id, kind, file, actor);
    return this.get(id);
  }

  async removeImage(
    id: number,
    kind: ImageKind,
    actor: AuthActor,
  ): Promise<DoctorResponseDto> {
    await this.common.removeImage(id, kind, actor);
    return this.get(id);
  }

  async listPatients(
    id: number,
    query: PaginationQueryDto,
  ): Promise<Paginated<DoctorPatientItemDto>> {
    await this.assertExists(id);
    const qb = this.db.doctorPatientRepository
      .createQueryBuilder('dp')
      .innerJoinAndSelect('dp.patient', 'p')
      .innerJoinAndSelect('p.account', 'a')
      .innerJoinAndSelect('p.division', 'dv')
      .innerJoinAndSelect('p.district', 'dt')
      .where('dp.doctorId = :id AND dp.isActive = true', { id })
      .andWhere('p.deletedAt IS NULL');
    if (query.search?.trim()) {
      const like = `%${escapeLike(query.search.trim())}%`;
      qb.andWhere(
        new Brackets((w) => {
          w.where('p.name ILIKE :like')
            .orWhere('p.nameBN ILIKE :like')
            .orWhere('a.mobile ILIKE :like');
        }),
      ).setParameter('like', like);
    }
    const [rows, total] = await qb
      .orderBy('dp.id', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();
    return paginated(
      rows.map((l) => ({
        linkId: l.id,
        patientId: l.patientId,
        name: l.patient.name,
        nameBN: l.patient.nameBN,
        mobile: l.patient.account.mobile,
        profilePicUrl: l.patient.profilePicUrl,
        division: l.patient.division ? toRef(l.patient.division) : null,
        district: l.patient.district ? toRef(l.patient.district) : null,
        linkedAt: l.createdAt,
      })),
      total,
      query.page,
      query.limit,
    );
  }

  /** Returns the replaced file's path. */
  /** Ids in the arrays and addresses must exist; the database cannot check. */
  private async assertReferences(
    manager: EntityManager,
    dto: UpdateDoctorDto,
    current: Doctor | null,
  ) {
    for (const { key, entity, label } of ID_LISTS) {
      const ids = dto[key];
      if (ids) {
        await assertIds(manager, entity, ids, label, current?.[key]);
      }
    }
    const patch = pickDefined(dto, PROFILE_FIELDS);
    for (const { prefix, label } of ADDRESSES) {
      const touched = Object.keys(patch).some(
        (k) => k.startsWith(prefix) && k.endsWith('Id'),
      );
      if (!touched) continue;
      // Checked as it will be saved, so clearing a parent needs its children cleared.
      await this.geo.assertSelection(
        manager,
        addressOf({ ...current, ...patch }, prefix),
        label,
      );
    }
  }

  private async assertExists(id: number) {
    const exists = await this.db.doctorRepository.exists({ where: { id } });
    if (!exists) throw new NotFoundException('Doctor not found');
  }

  private assertDate(value: string | null | undefined) {
    if (value && !isValidDate(value))
      throw new BadRequestException('bmdcExpiryDate must be a valid date');
  }

  private async assertBmdcFree(
    manager: EntityManager,
    code: string,
    ignoreId: number | null,
  ) {
    const hit = await manager.getRepository(Doctor).findOne({
      where: { bmdcCode: code },
      select: { id: true },
    });
    if (hit && hit.id !== ignoreId)
      throw new ConflictException('This BMDC code is already registered');
  }

  private async toAddress(
    doctor: Doctor,
    prefix: Prefix,
  ): Promise<DoctorAddressDto> {
    const ids = addressOf(doctor, prefix);
    const find = async (
      entity: typeof Division | typeof District | typeof Area | typeof SubArea,
      id: number | null,
    ): Promise<RefDto | null> => {
      if (!id) return null;
      const row = await this.db.manager
        .getRepository<RefDto>(entity)
        .findOne({ where: { id } });
      return row ? toRef(row) : null;
    };
    const [division, district, area, subArea] = await Promise.all([
      find(Division, ids.divisionId),
      find(District, ids.districtId),
      find(Area, ids.areaId),
      find(SubArea, ids.subAreaId),
    ]);
    return {
      ...ids,
      address: doctor[`${prefix}Address`],
      division,
      district,
      area,
      subArea,
    };
  }

  private async countsFor(ids: number[]): Promise<Map<number, Counts>> {
    const result = new Map<number, Counts>();
    if (!ids.length) return result;
    const group = async (
      repo: {
        createQueryBuilder(alias: string): SelectQueryBuilder<ObjectLiteral>;
      },
      extra?: string,
    ) => {
      const qb = repo
        .createQueryBuilder('x')
        .select('x.doctorId', 'doctorId')
        .addSelect('COUNT(*)', 'n')
        .where('x.doctorId IN (:...ids)', { ids });
      if (extra) qb.andWhere(extra);
      const rows = await qb
        .groupBy('x.doctorId')
        .getRawMany<{ doctorId: number; n: string }>();
      return new Map(rows.map((r) => [Number(r.doctorId), Number(r.n)]));
    };
    const [patients, staff, chambers] = await Promise.all([
      group(this.db.doctorPatientRepository, 'x.isActive = true'),
      group(this.db.doctorStaffRepository),
      group(this.db.chamberRepository),
    ]);
    for (const id of ids) {
      result.set(id, {
        patientCount: patients.get(id) ?? 0,
        staffCount: staff.get(id) ?? 0,
        chamberCount: chambers.get(id) ?? 0,
      });
    }
    return result;
  }

  /** `rows` need their account loaded. */
  private async toListItems(rows: Doctor[]): Promise<DoctorListItemDto[]> {
    const m = this.db.manager;
    const [counts, specialities, degrees, hospitals] = await Promise.all([
      this.countsFor(rows.map((d) => d.id)),
      refLookup(
        m,
        Speciality,
        rows.flatMap((d) => d.specialityIds),
      ),
      refLookup(
        m,
        Degree,
        rows.flatMap((d) => d.degreeIds),
      ),
      refLookup(
        m,
        Hospital,
        rows.flatMap((d) => d.hospitalIds),
      ),
    ]);
    return Promise.all(
      rows.map(async (d) => ({
        id: d.id,
        accountId: d.accountId,
        name: d.name,
        nameBN: d.nameBN,
        mobile: d.account.mobile,
        email: d.account.email,
        profilePicPath: d.profilePicPath,
        profilePicUrl: await this.uploads.url(
          d.profilePicPath,
          d.profilePicUrl,
        ),
        specialityIds: d.specialityIds,
        degreeIds: d.degreeIds,
        hospitalIds: d.hospitalIds,
        specialities: specialities(d.specialityIds),
        degrees: degrees(d.degreeIds),
        hospitals: hospitals(d.hospitalIds),
        status: d.status,
        isActive: d.isActive,
        accountActive: d.account.isActive,
        experience: d.experience,
        bmdcCode: d.bmdcCode,
        bmdcExpiryDate: d.bmdcExpiryDate,
        workingAt: d.workingAt,
        consultationDurationMinutes: d.consultationDurationMinutes,
        defaultFollowUpDays: d.defaultFollowUpDays,
        fee: d.fee,
        followupFee: d.followupFee,
        commission: d.commission,
        followupCommission: d.followupCommission,
        isVisible: d.isVisible,
        workDays: d.workDays,
        patientCount: counts.get(d.id)?.patientCount ?? 0,
        staffCount: counts.get(d.id)?.staffCount ?? 0,
        chamberCount: counts.get(d.id)?.chamberCount ?? 0,
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
        audit: toAuditInfo(d),
      })),
    );
  }
}
