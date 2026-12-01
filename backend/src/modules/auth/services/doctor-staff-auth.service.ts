import { Injectable } from '@nestjs/common';
import { UserType } from '../../../database/enums';
import { AuthResponseDto, AuthUserDto } from '../dtos/auth-response.dto';
import type { AuthActor } from '../types/auth-actor';
import { AuthCoreService } from './auth-core.service';

@Injectable()
export class DoctorStaffAuthService {
  constructor(private readonly core: AuthCoreService) {}

  login(
    identifier: string,
    password: string,
    device?: Record<string, unknown>,
  ): Promise<AuthResponseDto> {
    return this.core.login(UserType.DOCTOR_STAFF, identifier, password, device);
  }

  refresh(refreshToken: string): Promise<AuthResponseDto> {
    return this.core.refresh(UserType.DOCTOR_STAFF, refreshToken);
  }

  logout(refreshToken: string): Promise<void> {
    return this.core.logout(refreshToken);
  }

  me(actor: AuthActor): Promise<AuthUserDto> {
    return this.core.currentUser(actor);
  }
}
