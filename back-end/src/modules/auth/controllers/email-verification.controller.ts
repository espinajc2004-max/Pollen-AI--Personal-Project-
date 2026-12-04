import { BadRequestException, Body, ConflictException, Controller, HttpCode, Post } from '@nestjs/common';
import { CurrentUser, EmailVerificationService, Public } from '@nestjs/authentication';
import { Throttle, minutes } from '@nestjs/throttler';
import type { User } from '../../users/user.js';
import { VerifyEmailDto } from '../dto/verify-email.dto.js';

@Controller('auth/email')
export class EmailVerificationController {
  constructor(private readonly emailVerificationService: EmailVerificationService) {}

  @Public()
  @Post('verify')
  @HttpCode(200)
  async verify(@Body() body: VerifyEmailDto) {
    const verified = await this.emailVerificationService.verify(body.token);
    if (!verified) {
      throw new BadRequestException('This link has expired or was already used.', { errorCode: 'INVALID_LINK' });
    }
    return { email: verified.email, emailVerified: true };
  }

  @Throttle({ default: { limit: 3, ttl: minutes(15) } })
  @Post('verification')
  @HttpCode(202)
  async resend(@CurrentUser() user: User) {
    if (user.emailVerified) {
      throw new ConflictException('Your email is already verified.', { errorCode: 'EMAIL_ALREADY_VERIFIED' });
    }
    await this.emailVerificationService.send(user);
  }
}
