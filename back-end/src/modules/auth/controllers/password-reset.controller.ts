import { BadRequestException, Body, Controller, HttpCode, Post } from '@nestjs/common';
import { PasswordResetService, Public } from '@nestjs/authentication';
import { Throttle, minutes } from '@nestjs/throttler';
import { ForgotPasswordDto } from '../dto/forgot-password.dto.js';
import { ResetPasswordDto } from '../dto/reset-password.dto.js';

@Public()
@Controller('auth/password')
export class PasswordResetController {
  constructor(private readonly passwordResetService: PasswordResetService) {}

  @Throttle({ default: { limit: 3, ttl: minutes(15) } })
  @Post('forgot')
  @HttpCode(202)
  forgot(@Body() body: ForgotPasswordDto) {
    this.passwordResetService.request(body.email);
  }

  @Post('reset')
  @HttpCode(204)
  async reset(@Body() body: ResetPasswordDto) {
    if (!(await this.passwordResetService.reset(body.token, body.password, { signIn: true }))) {
      throw new BadRequestException('This link has expired or was already used.', { errorCode: 'INVALID_LINK' });
    }
  }
}
