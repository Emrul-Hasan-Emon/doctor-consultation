import { DoctorStaffGuard } from '../guards/doctor-staff.guard';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { Actor } from '../decorators/actor.decorator';
import type { AuthActor } from '../types/auth-actor';
import { AuthResponseDto, AuthUserDto } from '../dtos/auth-response.dto';
import { LoginDto } from '../dtos/login.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { DoctorStaffAuthService } from '../services/doctor-staff-auth.service';

@ApiTags('Doctor staff / Auth')
@Controller('api/auth/doctor-staff')
export class DoctorStaffAuthController {
  constructor(private readonly service: DoctorStaffAuthService) {}

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Doctor staff login with mobile or email and password',
  })
  @ApiOkResponse({ type: AuthResponseDto })
  login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.service.login(dto.identifier, dto.password, {
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });
  }

  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Exchange a refresh token for a new pair (rotation)',
  })
  @ApiOkResponse({ type: AuthResponseDto })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.service.refresh(dto.refreshToken);
  }

  @UseGuards(DoctorStaffGuard)
  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Revoke a refresh token' })
  async logout(@Body() dto: RefreshTokenDto) {
    await this.service.logout(dto.refreshToken);
  }

  @UseGuards(DoctorStaffGuard)
  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Current staff member' })
  @ApiOkResponse({ type: AuthUserDto })
  me(@Actor() actor: AuthActor) {
    return this.service.me(actor);
  }
}
