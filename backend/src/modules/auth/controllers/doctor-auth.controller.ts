import { DoctorGuard } from '../guards/doctor.guard';
import { DoctorPortalGuard } from '../guards/doctor-portal.guard';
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
import { DoctorAuthService } from '../services/doctor-auth.service';

@ApiTags('Doctor / Auth')
@Controller('api/auth/doctor')
export class DoctorAuthController {
  constructor(private readonly service: DoctorAuthService) {}

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Doctor login with mobile or email and password' })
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

  @UseGuards(DoctorGuard)
  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Revoke a refresh token' })
  async logout(@Body() dto: RefreshTokenDto) {
    await this.service.logout(dto.refreshToken);
  }

  @UseGuards(DoctorPortalGuard)
  @ApiBearerAuth()
  @Get('session')
  @ApiOperation({ summary: 'The signed in doctor or staff member' })
  @ApiOkResponse({ type: AuthUserDto })
  session(@Actor() actor: AuthActor) {
    return this.service.me(actor);
  }

  @UseGuards(DoctorGuard)
  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Current doctor' })
  @ApiOkResponse({ type: AuthUserDto })
  me(@Actor() actor: AuthActor) {
    return this.service.me(actor);
  }
}
