import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { NOTES } from './common/constants.js';
import type { EnvironmentVariables } from './config/env.validation.js';

export function configureApp(app: NestExpressApplication) {
  const config = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);
  const frontendUrl = config.get('FRONTEND_URL', { infer: true });

  app.useSecurityHeaders();
  app.useBodyParser('json', { limit: `${NOTES.contentMaxKB + 16}kb` });
  app.enableCsrfProtection({ trustedOrigins: [frontendUrl] });
  app.setGlobalPrefix('api');
  app.enableCors({ origin: frontendUrl, credentials: true });
  return app;
}
