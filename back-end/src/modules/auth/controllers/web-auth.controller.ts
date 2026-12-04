import {
  Body,
  Controller,
  Get,
  HttpCode,
  Logger,
  NotFoundException,
  Patch,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import {
  CurrentUser,
  EmailVerificationService,
  Public,
  SessionService,
  SignInService,
  TokenService,
} from '@nestjs/authentication';
import { Throttle, minutes } from '@nestjs/throttler';
import { SignInDto } from '../dto/sign-in.dto.js';
import { SignUpDto } from '../dto/sign-up.dto.js';
import { UpdateProfileDto } from '../dto/update-profile.dto.js';
import type { User } from '../../users/user.js';
import { UsersRepository } from '../../users/users.repository.js';
import { ChangePasswordDto } from '../dto/change-password.dto.js';
import { CredentialsService, invalidCredentials } from '../services/credentials.service.js';

@Controller('auth')
export class WebAuthController {
  private readonly logger = new Logger(WebAuthController.name);

  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
    private readonly sessionService: SessionService,
    private readonly tokenService: TokenService,
    private readonly usersRepository: UsersRepository,
    private readonly emailVerificationService: EmailVerificationService,
  ) {}

  @Public()
  @Post('sign-up')
  async signUp(@Body() body: SignUpDto) {
    const user = await this.credentialsService.register(body);
    await this.signInService.signIn(user.id, { method: 'password' });
    this.emailVerificationService
      .send(user)
      .catch((error: unknown) => this.logger.error(`Verification email for ${user.id} not sent`, error));
    return user;
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: minutes(15) } })
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body() body: SignInDto) {
    const user = await this.credentialsService.verify(body.email, body.password);
    if (!user) {
      throw invalidCredentials();
    }
    await this.signInService.signIn(user.id, { method: 'password' });
    return user;
  }

  @Public()
  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    if (!(await this.signInService.signOut())) {
      throw new UnauthorizedException('Not signed in', { errorCode: 'NOT_SIGNED_IN' });
    }
  }

  @Get('me')
  me(@CurrentUser() user: User) {
    return user;
  }

  @Patch('me')
  async updateMe(@CurrentUser() user: User, @Body() body: UpdateProfileDto) {
    const updated = await this.usersRepository.updateName(user.id, body);
    if (!updated) {
      throw new NotFoundException('Account not found');
    }
    return updated;
  }

  @Throttle({ default: { limit: 5, ttl: minutes(15) } })
  @Post('password')
  @HttpCode(204)
  async changePassword(@CurrentUser() user: User, @Body() body: ChangePasswordDto) {
    await this.credentialsService.changePassword(user, body.currentPassword, body.password);
    const kept = await this.signInService.rotateSession();
    await this.sessionService.revokeAll(user.id, { except: kept?.session.id });
    await this.tokenService.revokeAll(user.id);
  }
}
