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
import { PatientGuard } from '../guards/patient.guard';
import { AuthResponseDto, AuthUserDto } from '../dtos/auth-response.dto';
import {
  OtpSentDto,
  RequestOtpDto,
  SelectDoctorDto,
  VerifyOtpDto,
} from '../dtos/patient-auth.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { PatientAuthService } from '../services/patient-auth.service';
import type { AuthActor } from '../types/auth-actor';

@ApiTags('Patient / Auth')
@Controller('api/auth/patient')
export class PatientAuthController {
  constructor(private readonly service: PatientAuthService) {}

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('otp/request')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Send a sign in code to a registered patient mobile',
    description:
      'The answer is the same for unknown numbers. One code a minute per number.',
  })
  @ApiOkResponse({ type: OtpSentDto })
  request(@Body() dto: RequestOtpDto) {
    return this.service.requestCode(dto.mobile);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('otp/verify')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Sign in with the code',
    description:
      'With exactly one doctor the token already carries that doctor; with several, pick one with select-doctor.',
  })
  @ApiOkResponse({ type: AuthResponseDto })
  verify(@Body() dto: VerifyOtpDto, @Req() req: Request) {
    return this.service.verifyCode(dto.mobile, dto.code, {
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });
  }

  @UseGuards(PatientGuard)
  @ApiBearerAuth()
  @Post('select-doctor')
  @HttpCode(200)
  @ApiOperation({ summary: 'Choose which doctor to book with' })
  @ApiOkResponse({ type: AuthResponseDto })
  selectDoctor(@Actor() actor: AuthActor, @Body() dto: SelectDoctorDto) {
    return this.service.selectDoctor(actor, dto.refreshToken, dto.doctorId);
  }

  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({ summary: 'Exchange a refresh token for a new pair' })
  @ApiOkResponse({ type: AuthResponseDto })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.service.refresh(dto.refreshToken);
  }

  @UseGuards(PatientGuard)
  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Revoke a refresh token' })
  async logout(@Body() dto: RefreshTokenDto) {
    await this.service.logout(dto.refreshToken);
  }

  @UseGuards(PatientGuard)
  @ApiBearerAuth()
  @Get('session')
  @ApiOperation({ summary: 'The signed in patient' })
  @ApiOkResponse({ type: AuthUserDto })
  session(@Actor() actor: AuthActor) {
    return this.service.me(actor);
  }
}
