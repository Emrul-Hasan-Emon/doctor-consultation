import { Injectable } from '@nestjs/common';
import type { AuthActor } from '../../auth/types/auth-actor';
import { Paginated } from '../../shared/dto/paginated';
import {
  CreateDoctorStaffDto,
  DoctorStaffListQueryDto,
  DoctorStaffResponseDto,
  UpdateDoctorStaffDto,
} from '../dtos/admin-doctor-staff.dto';
import { DoctorStaffCommonService } from './doctor-staff-common.service';

@Injectable()
export class AdminDoctorStaffService {
  constructor(private readonly common: DoctorStaffCommonService) {}

  list(
    query: DoctorStaffListQueryDto,
  ): Promise<Paginated<DoctorStaffResponseDto>> {
    return this.common.list(query);
  }

  get(id: number): Promise<DoctorStaffResponseDto> {
    return this.common.get(id);
  }

  create(
    dto: CreateDoctorStaffDto,
    actor: AuthActor,
  ): Promise<DoctorStaffResponseDto> {
    return this.common.create(dto, actor);
  }

  update(
    id: number,
    dto: UpdateDoctorStaffDto,
    actor: AuthActor,
  ): Promise<DoctorStaffResponseDto> {
    return this.common.update(id, dto, actor);
  }

  resetPassword(id: number, password: string, actor: AuthActor): Promise<void> {
    return this.common.resetPassword(id, password, actor);
  }

  remove(id: number, actor: AuthActor): Promise<void> {
    return this.common.remove(id, actor);
  }
}
