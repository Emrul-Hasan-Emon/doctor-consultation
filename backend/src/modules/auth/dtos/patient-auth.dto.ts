import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, Length, Matches, MaxLength } from 'class-validator';

export class RequestOtpDto {
  @ApiProperty({ example: '01711111111' })
  @IsString()
  @MaxLength(20)
  mobile: string;
}

export class OtpSentDto {
  @ApiProperty() sent: boolean;
  @ApiProperty({ description: 'Seconds the code stays valid' })
  expiresInSeconds: number;
  @ApiPropertyOptional({
    description:
      'The code itself. Only when OTP_ECHO is on outside production.',
  })
  devCode?: string;
}

export class VerifyOtpDto extends RequestOtpDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/, { message: 'code must be 6 digits' })
  code: string;
}

export class SelectDoctorDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  doctorId: number;

  @ApiProperty({ description: 'The current refresh token; it is replaced' })
  @IsString()
  @MaxLength(512)
  refreshToken: string;
}
