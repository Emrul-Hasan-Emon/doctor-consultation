import { Injectable } from '@nestjs/common';
import type { AuthActor } from '../../auth/types/auth-actor';
import { Paginated } from '../../shared/dto/paginated';
import {
  CreateDoctorStaffDto,
  DoctorStaffListQueryDto,
  DoctorStaffResponseDto,
  UpdateDoctorStaffDto,
} from '../dtos/admin-doctor-staff.dto';
import { StaffMediaType } from '../../../database/enums';
import type { UploadedImage } from '../../shared/upload/upload.service';
import type { StaffImageKind } from './doctor-staff-common.service';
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

  setImage(
    id: number,
    kind: StaffImageKind,
    file: UploadedImage | undefined,
    actor: AuthActor,
  ) {
    return this.common.setImage(id, kind, file, actor);
  }

  removeImage(id: number, kind: StaffImageKind, actor: AuthActor) {
    return this.common.removeImage(id, kind, actor);
  }

  addMedia(
    id: number,
    type: StaffMediaType,
    file: Express.Multer.File | undefined,
    actor: AuthActor,
  ) {
    return this.common.addMedia(id, type, file, file?.originalname, actor);
  }

  removeMedia(id: number, mediaId: number, actor: AuthActor) {
    return this.common.removeMedia(id, mediaId, actor);
  }
}
