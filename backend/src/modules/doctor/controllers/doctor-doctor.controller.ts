import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import { DoctorGuard } from '../../auth/guards/doctor.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  IMAGE_BODY,
  ImageUpload,
} from '../../shared/upload/image-upload.interceptor';
import { ChangePasswordDto } from '../dtos/change-password.dto';
import { DoctorProfileDto, UpdateProfileDto } from '../dtos/doctor-profile.dto';
import { DoctorDoctorService } from '../services/doctor-doctor.service';

// The guard only lets doctors and their staff in, so doctorId is always set.
const own = (actor: AuthActor) => actor.doctorId as number;

// Staff may read the profile; only the doctor changes it, the signature above all.
@ApiTags('Doctor / Profile')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/doctor')
export class DoctorDoctorController {
  constructor(private readonly service: DoctorDoctorService) {}

  @Get('profile')
  @ApiOperation({ summary: "The signed in doctor's profile" })
  @ApiOkResponse({ type: DoctorProfileDto })
  profile(@Actor() actor: AuthActor) {
    return this.service.profile(own(actor));
  }

  @UseGuards(DoctorGuard)
  @Post('password')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Change the own password; every sign in then ends',
  })
  async changePassword(
    @Actor() actor: AuthActor,
    @Body() dto: ChangePasswordDto,
  ): Promise<void> {
    await this.service.changePassword(actor, dto);
  }

  @UseGuards(DoctorGuard)
  @Patch('profile')
  @ApiOkResponse({ type: DoctorProfileDto })
  update(@Actor() actor: AuthActor, @Body() dto: UpdateProfileDto) {
    return this.service.update(actor, own(actor), dto);
  }

  @UseGuards(DoctorGuard)
  @Post('profile-pic')
  @UseInterceptors(ImageUpload())
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY)
  setPicture(
    @Actor() actor: AuthActor,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.service.setImage(actor, own(actor), 'profilePic', file);
  }

  @UseGuards(DoctorGuard)
  @Delete('profile-pic')
  removePicture(@Actor() actor: AuthActor) {
    return this.service.removeImage(actor, own(actor), 'profilePic');
  }

  @UseGuards(DoctorGuard)
  @Post('signature')
  @UseInterceptors(ImageUpload())
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY)
  setSignature(
    @Actor() actor: AuthActor,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.service.setImage(actor, own(actor), 'signature', file);
  }

  @UseGuards(DoctorGuard)
  @Delete('signature')
  removeSignature(@Actor() actor: AuthActor) {
    return this.service.removeImage(actor, own(actor), 'signature');
  }

  @UseGuards(DoctorGuard)
  @Post('access-key')
  @HttpCode(200)
  @ApiOperation({ summary: 'Make a new key; the old one stops working' })
  newAccessKey(@Actor() actor: AuthActor) {
    return this.service.regenerateAccessKey(actor, own(actor));
  }
}
