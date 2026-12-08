import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { PatientGuard } from '../../auth/guards/patient.guard';
import {
  IMAGE_BODY,
  ImageUpload,
} from '../../shared/upload/image-upload.interceptor';
import type { AuthActor } from '../../auth/types/auth-actor';
import { JoinDoctorDto, MyRequestDto } from '../dtos/patient-request.dto';
import { PatientRequestService } from '../services/patient-request.service';
import {
  PatientProfileDto,
  UpdateMyProfileDto,
} from '../dtos/patient-profile.dto';
import { PatientPatientService } from '../services/patient-patient.service';

@ApiTags('Patient / Profile')
@ApiBearerAuth()
@UseGuards(PatientGuard)
@Controller('api/patient/patient')
export class PatientPatientController {
  constructor(
    private readonly service: PatientPatientService,
    private readonly requests: PatientRequestService,
  ) {}

  @Get('profile')
  @ApiOperation({ summary: 'My own details' })
  @ApiOkResponse({ type: PatientProfileDto })
  profile(@Actor() actor: AuthActor) {
    return this.service.profile(actor);
  }

  @Put('profile')
  @ApiOperation({
    summary: 'Change my details (not the mobile number)',
  })
  @ApiOkResponse({ type: PatientProfileDto })
  update(@Actor() actor: AuthActor, @Body() dto: UpdateMyProfileDto) {
    return this.service.update(actor, dto);
  }

  // Six characters from a small alphabet: slow guessing down.
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('join')
  @HttpCode(200)
  @ApiOperation({ summary: "Ask to join a doctor with the doctor's key" })
  @ApiOkResponse({ type: MyRequestDto })
  join(@Actor() actor: AuthActor, @Body() dto: JoinDoctorDto) {
    return this.requests.join(actor, dto.key);
  }

  @Get('requests')
  @ApiOperation({ summary: 'My requests that are waiting or were refused' })
  @ApiOkResponse({ type: [MyRequestDto] })
  requestsOfMine(@Actor() actor: AuthActor) {
    return this.requests.mine(actor);
  }

  @Post('photo')
  @UseInterceptors(ImageUpload())
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY)
  @ApiOperation({ summary: 'Upload or replace my profile picture' })
  @ApiOkResponse({ type: PatientProfileDto })
  setPhoto(
    @Actor() actor: AuthActor,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.service.setPhoto(actor, file);
  }

  @Delete('photo')
  @ApiOkResponse({ type: PatientProfileDto })
  removePhoto(@Actor() actor: AuthActor) {
    return this.service.removePhoto(actor);
  }
}
