import { Injectable } from '@nestjs/common';
import { AuthActor } from '../types/auth-actor';
import { UserType } from '../../../database/enums';
import { AuthResponseDto, AuthUserDto } from '../dtos/auth-response.dto';
import { AuthCoreService } from './auth-core.service';

@Injectable()
export class AdminAuthService {
  constructor(private readonly core: AuthCoreService) {}

  login(
    identifier: string,
    password: string,
    device?: Record<string, unknown>,
  ): Promise<AuthResponseDto> {
    return this.core.login(UserType.ADMIN, identifier, password, device);
  }

  refresh(refreshToken: string): Promise<AuthResponseDto> {
    return this.core.refresh(UserType.ADMIN, refreshToken);
  }

  logout(refreshToken: string): Promise<void> {
    return this.core.logout(refreshToken);
  }

  changePassword(
    actor: AuthActor,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    return this.core.changePassword(actor, currentPassword, newPassword);
  }

  me(actor: AuthActor): Promise<AuthUserDto> {
    return this.core.currentUser(actor);
  }
}
