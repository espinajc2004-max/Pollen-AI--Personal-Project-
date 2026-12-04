import { PickType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsString } from 'class-validator';
import { SignUpDto } from './sign-up.dto.js';

export class ChangePasswordDto extends PickType(SignUpDto, ['password'] as const) {
  @IsString()
  @IsNotEmpty({ message: 'Enter your current password.' })
  currentPassword: string;
}
