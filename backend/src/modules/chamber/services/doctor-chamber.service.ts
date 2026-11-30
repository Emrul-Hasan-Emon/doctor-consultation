import { Injectable, NotFoundException } from '@nestjs/common';
import type { AuthActor } from '../../auth/types/auth-actor';
import { toRef } from '../../shared/dto/ref.dto';
import { DatabaseService } from '../../../database/database.service';
import { ChamberResourceDto } from '../dtos/chamber-response.dto';
import { ReplaceScheduleDto } from '../dtos/chamber-schedule-input.dto';
import {
  DoctorChamberOptionDto,
  DoctorCreateChamberDto,
} from '../dtos/doctor-chamber.dto';
import { UpdateChamberDto } from '../dtos/update-chamber.dto';
import { ChamberCommonService } from './chamber-common.service';
import { ChamberScheduleService } from './chamber-schedule.service';

/** A doctor reads and changes only their own chambers. */
@Injectable()
export class DoctorChamberService {
  constructor(
    private readonly db: DatabaseService,
    private readonly schedule: ChamberScheduleService,
    private readonly common: ChamberCommonService,
  ) {}

  list(doctorId: number): Promise<ChamberResourceDto[]> {
    return this.schedule.getResources({ doctorId });
  }

  async get(doctorId: number, id: number): Promise<ChamberResourceDto> {
    const [chamber] = await this.schedule.getResources({ id, doctorId });
    if (!chamber) throw new NotFoundException('Chamber not found');
    return chamber;
  }

  create(
    actor: AuthActor,
    doctorId: number,
    dto: DoctorCreateChamberDto,
  ): Promise<ChamberResourceDto> {
    return this.common.create(actor, { ...dto, doctorId });
  }

  update(
    actor: AuthActor,
    doctorId: number,
    id: number,
    dto: UpdateChamberDto,
  ): Promise<ChamberResourceDto> {
    return this.common.update(actor, id, dto, doctorId);
  }

  replaceSchedule(
    actor: AuthActor,
    doctorId: number,
    id: number,
    dto: ReplaceScheduleDto,
  ): Promise<ChamberResourceDto> {
    return this.common.replaceSchedule(actor, id, dto, doctorId);
  }

  remove(actor: AuthActor, doctorId: number, id: number): Promise<void> {
    return this.common.remove(actor, id, doctorId);
  }

  /** The doctor's active chambers, for pickers. */
  async options(doctorId: number): Promise<DoctorChamberOptionDto[]> {
    const rows = await this.db.chamberRepository.find({
      where: { doctorId, isActive: true },
      relations: { hospital: true },
      order: { id: 'ASC' },
    });
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      nameBN: c.nameBN,
      chamberType: c.chamberType,
      hospital: c.hospital ? toRef(c.hospital) : null,
      fee: c.fee,
      advanceBookingDays: c.advanceBookingDays,
    }));
  }
}
