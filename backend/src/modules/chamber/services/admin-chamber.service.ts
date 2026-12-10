import { toFeeRules } from '../utils/fee-plan';
import { In } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { toRef } from '../../shared/dto/ref.dto';
import { Brackets } from 'typeorm';
import { paginated, Paginated } from '../../shared/dto/paginated';
import type { AuthActor } from '../../auth/types/auth-actor';
import { escapeLike } from '../../shared/utils/like';
import { DatabaseService } from '../../../database/database.service';
import { ChamberTurn } from '../../../database/entities';
import { ChamberQueryDto } from '../dtos/chamber-query.dto';
import {
  ChamberListItemDto,
  ChamberResourceDto,
} from '../dtos/chamber-response.dto';
import { ReplaceScheduleDto } from '../dtos/chamber-schedule-input.dto';
import { CreateChamberDto } from '../dtos/create-chamber.dto';
import { UpdateChamberDto } from '../dtos/update-chamber.dto';
import { ChamberCommonService } from './chamber-common.service';
import { ChamberScheduleService } from './chamber-schedule.service';

@Injectable()
export class AdminChamberService {
  constructor(
    private readonly db: DatabaseService,
    private readonly schedule: ChamberScheduleService,
    private readonly common: ChamberCommonService,
  ) {}

  async list(query: ChamberQueryDto): Promise<Paginated<ChamberListItemDto>> {
    const qb = this.db.chamberRepository
      .createQueryBuilder('c')
      .innerJoinAndSelect('c.doctor', 'd')
      .leftJoinAndSelect('c.hospital', 'h')
      .leftJoinAndSelect('c.division', 'dv')
      .leftJoinAndSelect('c.district', 'ds');
    if (query.doctorId) qb.andWhere('c.doctorId = :doctorId', query);
    if (query.hospitalId) qb.andWhere('c.hospitalId = :hospitalId', query);
    if (query.chamberType) qb.andWhere('c.chamberType = :chamberType', query);
    if (query.divisionId) qb.andWhere('c.divisionId = :divisionId', query);
    if (query.isActive !== undefined) {
      qb.andWhere('c.isActive = :isActive', query);
    }
    if (query.search) {
      const search = `%${escapeLike(query.search)}%`;
      qb.andWhere(
        new Brackets((w) =>
          w
            .where('c.name ILIKE :search')
            .orWhere('c.nameBN ILIKE :search')
            .orWhere('c.address ILIKE :search')
            .orWhere('d.name ILIKE :search')
            .orWhere('d.nameBN ILIKE :search')
            .orWhere('h.name ILIKE :search')
            .orWhere('h.nameBN ILIKE :search'),
        ),
      ).setParameter('search', search);
    }
    const [rows, total] = await qb
      .orderBy('c.id', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();

    const open = rows.length
      ? await this.db.chamberDayRepository
          .createQueryBuilder('day')
          .select('day.chamberId', 'chamberId')
          .addSelect('day.weekday', 'weekday')
          .innerJoin(ChamberTurn, 't', 't.chamberDayId = day.id')
          .where('day.chamberId IN (:...ids)', { ids: rows.map((r) => r.id) })
          .andWhere('day.isOff = false')
          .andWhere('t.isActive = true')
          .groupBy('day.chamberId')
          .addGroupBy('day.weekday')
          .getRawMany<{ chamberId: number; weekday: number }>()
      : [];
    const openDays = new Map<number, number[]>();
    for (const o of open) {
      const list = openDays.get(Number(o.chamberId)) ?? [];
      list.push(Number(o.weekday));
      openDays.set(Number(o.chamberId), list);
    }

    const feeRules = rows.length
      ? await this.db.chamberFeeRuleRepository.findBy({
          chamberId: In(rows.map((c) => c.id)),
        })
      : [];
    const items = rows.map((c) => ({
      id: c.id,
      name: c.name,
      nameBN: c.nameBN,
      chamberType: c.chamberType,
      doctor: { id: c.doctor.id, name: c.doctor.name, nameBN: c.doctor.nameBN },
      hospital: c.hospital
        ? {
            id: c.hospital.id,
            name: c.hospital.name,
            nameBN: c.hospital.nameBN,
          }
        : null,
      division: c.division ? toRef(c.division) : null,
      district: c.district ? toRef(c.district) : null,
      address: c.address,
      fee: c.fee,
      chargesReportFee: c.chargesReportFee,
      paymentMode: c.paymentMode,
      feeRules: toFeeRules(feeRules.filter((r) => r.chamberId === c.id)),
      isActive: c.isActive,
      openDays: (openDays.get(c.id) ?? []).sort((a, b) => a - b),
    }));
    return paginated(items, total, query.page, query.limit);
  }

  get(id: number): Promise<ChamberResourceDto> {
    return this.schedule.getResource(id);
  }

  create(actor: AuthActor, dto: CreateChamberDto): Promise<ChamberResourceDto> {
    return this.common.create(actor, dto);
  }

  update(
    actor: AuthActor,
    id: number,
    dto: UpdateChamberDto,
  ): Promise<ChamberResourceDto> {
    return this.common.update(actor, id, dto);
  }

  replaceSchedule(
    actor: AuthActor,
    id: number,
    dto: ReplaceScheduleDto,
  ): Promise<ChamberResourceDto> {
    return this.common.replaceSchedule(actor, id, dto);
  }

  remove(actor: AuthActor, id: number): Promise<void> {
    return this.common.remove(actor, id);
  }
}
