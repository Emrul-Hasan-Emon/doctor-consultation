import { Injectable } from '@nestjs/common';
import type { AuthActor } from '../../auth/types/auth-actor';
import { Paginated } from '../../shared/dto/paginated';
import {
  DoctorStaffResponseDto,
  UpdateDoctorStaffDto,
} from '../dtos/admin-doctor-staff.dto';
import {
  DoctorCreateStaffDto,
  DoctorStaffQueryDto,
} from '../dtos/doctor-doctor-staff.dto';
import { StaffMediaType } from '../../../database/enums';
import type { UploadedImage } from '../../shared/upload/upload.service';
import type { StaffImageKind } from './doctor-staff-common.service';
import { DoctorStaffCommonService } from './doctor-staff-common.service';

/** A doctor manages only their own staff. */
@Injectable()
export class DoctorDoctorStaffService {
  constructor(private readonly common: DoctorStaffCommonService) {}

  list(
    doctorId: number,
    query: DoctorStaffQueryDto,
  ): Promise<Paginated<DoctorStaffResponseDto>> {
    return this.common.list(Object.assign(query, { doctorId }));
  }

  get(doctorId: number, id: number): Promise<DoctorStaffResponseDto> {
    return this.common.get(id, doctorId);
  }

  create(
    actor: AuthActor,
    doctorId: number,
    dto: DoctorCreateStaffDto,
  ): Promise<DoctorStaffResponseDto> {
    return this.common.create({ ...dto, doctorId }, actor);
  }

  update(
    actor: AuthActor,
    doctorId: number,
    id: number,
    dto: UpdateDoctorStaffDto,
  ): Promise<DoctorStaffResponseDto> {
    return this.common.update(id, dto, actor, doctorId);
  }

  resetPassword(
    actor: AuthActor,
    doctorId: number,
    id: number,
    password: string,
  ): Promise<void> {
    return this.common.resetPassword(id, password, actor, doctorId);
  }

  remove(actor: AuthActor, doctorId: number, id: number): Promise<void> {
    return this.common.remove(id, actor, doctorId);
  }

  setImage(
    actor: AuthActor,
    doctorId: number,
    id: number,
    kind: StaffImageKind,
    file: UploadedImage | undefined,
  ) {
    return this.common.setImage(id, kind, file, actor, doctorId);
  }

  removeImage(
    actor: AuthActor,
    doctorId: number,
    id: number,
    kind: StaffImageKind,
  ) {
    return this.common.removeImage(id, kind, actor, doctorId);
  }

  addMedia(
    actor: AuthActor,
    doctorId: number,
    id: number,
    type: StaffMediaType,
    file: Express.Multer.File | undefined,
  ) {
    return this.common.addMedia(
      id,
      type,
      file,
      file?.originalname,
      actor,
      doctorId,
    );
  }

  removeMedia(actor: AuthActor, doctorId: number, id: number, mediaId: number) {
    return this.common.removeMedia(id, mediaId, actor, doctorId);
  }
}
