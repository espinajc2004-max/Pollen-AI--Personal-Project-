import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { EmailVerificationController } from './controllers/email-verification.controller.js';
import { MobileTokensController } from './controllers/mobile-tokens.controller.js';
import { PasswordResetController } from './controllers/password-reset.controller.js';
import { WebAuthController } from './controllers/web-auth.controller.js';
import { JwtAuth } from './providers/jwt-auth.provider.js';
import { SessionAuth } from './providers/session-auth.provider.js';
import { CredentialsService } from './services/credentials.service.js';
import { EmailVerificationMailer } from './services/email-verification.mailer.js';
import { MailerService } from './services/mailer.service.js';
import { PasswordResetMailer } from './services/password-reset.mailer.js';

@Module({
  imports: [UsersModule],
  controllers: [WebAuthController, MobileTokensController, EmailVerificationController, PasswordResetController],
  providers: [SessionAuth, JwtAuth, CredentialsService, MailerService, EmailVerificationMailer, PasswordResetMailer],
})
export class AuthModule {}
