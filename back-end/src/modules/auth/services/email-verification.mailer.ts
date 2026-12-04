import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, EmailVerificationHandler, type EmailVerificationLink } from '@nestjs/authentication';
import { UsersRepository } from '../../users/users.repository.js';
import { MailerService } from './mailer.service.js';

@Injectable()
export class EmailVerificationMailer extends EmailVerificationHandler {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly mailer: MailerService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('emailVerification', this);
  }

  async send({ email, url }: EmailVerificationLink) {
    await this.mailer.sendLink({
      to: email,
      subject: 'Confirm your email address',
      intro: 'Welcome to Pollen! Confirm that this email address is yours:',
      button: 'Confirm my email',
      url,
      outro: "The link works once, for 24 hours. If you didn't make an account, ignore this email.",
    });
  }

  markVerified(userId: string, email: string) {
    return this.usersRepository.markEmailVerified(userId, email);
  }
}
