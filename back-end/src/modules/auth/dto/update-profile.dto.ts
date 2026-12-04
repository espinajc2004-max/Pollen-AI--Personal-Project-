import { PickType } from '@nestjs/mapped-types';
import { SignUpDto } from './sign-up.dto.js';

export class UpdateProfileDto extends PickType(SignUpDto, ['firstName', 'lastName'] as const) {}
