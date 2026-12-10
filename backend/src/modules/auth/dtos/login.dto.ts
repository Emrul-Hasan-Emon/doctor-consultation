import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'Mobile number or email',
    example: '01700000000',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  identifier: string;

  @ApiProperty({ example: 'ChangeMe123!' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;
}

/** At least 10 characters with a letter and a digit. */
export const STRONG_PASSWORD = /^(?=.*[A-Za-z])(?=.*\d).{10,128}$/;
export const STRONG_PASSWORD_MESSAGE =
  'password must be 10 to 128 characters with at least one letter and one digit';

export class AdminChangePasswordDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  currentPassword: string;

  @ApiProperty({ description: STRONG_PASSWORD_MESSAGE })
  @IsString()
  @Matches(STRONG_PASSWORD, { message: STRONG_PASSWORD_MESSAGE })
  newPassword: string;
}
