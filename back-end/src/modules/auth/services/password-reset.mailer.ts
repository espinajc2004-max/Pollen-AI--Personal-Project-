import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, PasswordResetHandler, type PasswordResetLink } from '@nestjs/authentication';
import { UsersRepository } from '../../users/users.repository.js';
import { MailerService } from './mailer.service.js';

@Injectable()
export class PasswordResetMailer extends PasswordResetHandler {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly mailer: MailerService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('passwordReset', this);
  }

  async findUser(email: string) {
    const found = await this.usersRepository.findCredentials(email);
    return found && { id: found.user.id, email: found.user.email, passwordHash: found.passwordHash };
  }

  async send({ email, url }: PasswordResetLink) {
    await this.mailer.sendLink({
      to: email,
      subject: 'Reset your password',
      intro: 'Someone asked to reset the password of your Pollen account.',
      button: 'Choose a new password',
      url,
      outro: "The link works once, for 1 hour. If it wasn't you, ignore this email: your password stays as it is.",
    });
  }

  updatePassword(userId: string, passwordHash: string) {
    return this.usersRepository.updatePasswordHash(userId, passwordHash);
  }
}
