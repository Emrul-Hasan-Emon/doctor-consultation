import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ActorContextInterceptor } from './interceptors/actor-context.interceptor';
import { AdminGuard } from './guards/admin.guard';
import { DoctorGuard } from './guards/doctor.guard';
import { DoctorPortalGuard } from './guards/doctor-portal.guard';
import { DoctorStaffGuard } from './guards/doctor-staff.guard';
import { PatientGuard } from './guards/patient.guard';
import { SuperAdminGuard } from './guards/super-admin.guard';
import { AdminAuthController } from './controllers/admin-auth.controller';
import { DoctorAuthController } from './controllers/doctor-auth.controller';
import { DoctorStaffAuthController } from './controllers/doctor-staff-auth.controller';
import { PatientAuthController } from './controllers/patient-auth.controller';
import { AccountService } from './services/account.service';
import { AdminAuthService } from './services/admin-auth.service';
import { AuthCoreService } from './services/auth-core.service';
import { DoctorAuthService } from './services/doctor-auth.service';
import { DoctorStaffAuthService } from './services/doctor-staff-auth.service';
import { PatientAuthService } from './services/patient-auth.service';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: Number(config.get('JWT_ACCESS_TTL_SECONDS') ?? 900),
        },
      }),
    }),
  ],
  controllers: [
    AdminAuthController,
    DoctorAuthController,
    DoctorStaffAuthController,
    PatientAuthController,
  ],
  providers: [
    AuthCoreService,
    AccountService,
    AdminAuthService,
    DoctorAuthService,
    DoctorStaffAuthService,
    PatientAuthService,
    // Authentication is per role: controllers apply AdminGuard, DoctorGuard,
    // DoctorStaffGuard, DoctorPortalGuard or PatientGuard. Only throttling is global.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: ActorContextInterceptor },
    AdminGuard,
    SuperAdminGuard,
    DoctorGuard,
    DoctorStaffGuard,
    DoctorPortalGuard,
    PatientGuard,
  ],
  exports: [
    AuthCoreService,
    AccountService,
    AdminGuard,
    SuperAdminGuard,
    DoctorGuard,
    DoctorStaffGuard,
    DoctorPortalGuard,
    PatientGuard,
  ],
})
export class AuthModule {}
