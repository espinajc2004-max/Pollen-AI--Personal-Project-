import { PickType } from '@nestjs/mapped-types';
import { SignInDto } from './sign-in.dto.js';

export class ForgotPasswordDto extends PickType(SignInDto, ['email'] as const) {}
