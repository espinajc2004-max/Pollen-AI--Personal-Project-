import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public, TokenService } from '@nestjs/authentication';
import { Throttle, minutes } from '@nestjs/throttler';
import { RefreshTokenDto } from '../dto/refresh-token.dto.js';
import { SignInDto } from '../dto/sign-in.dto.js';
import { CredentialsService, invalidCredentials } from '../services/credentials.service.js';

@Public()
@Controller('auth/token')
export class MobileTokensController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly tokenService: TokenService,
  ) {}

  @Throttle({ default: { limit: 5, ttl: minutes(15) } })
  @Post()
  @HttpCode(200)
  async issue(@Body() body: SignInDto) {
    const user = await this.credentialsService.verify(body.email, body.password);
    if (!user) {
      throw invalidCredentials();
    }
    return this.tokenService.issue(user.id, { method: 'password', claims: { amr: ['pwd'] } });
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body() { refreshToken }: RefreshTokenDto) {
    return this.tokenService.refresh(refreshToken);
  }

  @Post('revoke')
  @HttpCode(204)
  async revoke(@Body() { refreshToken }: RefreshTokenDto) {
    await this.tokenService.revoke(refreshToken);
  }
}
