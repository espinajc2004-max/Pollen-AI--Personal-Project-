import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
  ValidateIf,
  validateSync,
} from 'class-validator';

export enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV: Environment = Environment.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3001;

  @IsUrl({ require_tld: false, require_protocol: true, protocols: ['http', 'https'] })
  FRONTEND_URL: string = 'http://localhost:3000';

  @IsUrl({ require_tld: false, require_protocol: true, protocols: ['http', 'https'] })
  API_URL: string = 'http://localhost:3001';

  @Matches(/^postgres(ql)?:\/\/\S+$/, {
    message: 'DATABASE_URL must be a postgres:// or postgresql:// connection string',
  })
  DATABASE_URL: string;

  @IsString()
  @MinLength(32, { message: 'JWT_SECRET must be at least 32 characters (openssl rand -base64 32)' })
  JWT_SECRET: string;

  @IsOptional()
  @Matches(/^postgres(ql)?:\/\/\S+$/, {
    message: 'DATABASE_URL_DIRECT must be a postgres:// or postgresql:// connection string',
  })
  DATABASE_URL_DIRECT?: string;

  @IsUrl({ require_tld: false, require_protocol: true, protocols: ['http', 'https'] })
  AI_SERVICE_URL: string = 'http://localhost:8000';

  @IsOptional()
  @IsString()
  @MinLength(32, { message: 'AI_SERVICE_KEY must be at least 32 characters (the same value as ai-service/.env)' })
  AI_SERVICE_KEY?: string;

  @ValidateIf(
    (env: EnvironmentVariables) =>
      (env.NODE_ENV === Environment.Production && !env.RESEND_API_KEY) || env.SMTP_URL !== undefined,
  )
  @Matches(/^smtps?:\/\/\S+$/, {
    message: 'SMTP_URL must be an smtp:// or smtps:// URL (production needs it or RESEND_API_KEY)',
  })
  SMTP_URL?: string;

  @IsOptional()
  @Matches(/^re_\S+$/, { message: 'RESEND_API_KEY must start with re_' })
  RESEND_API_KEY?: string;

  @Matches(/<[^\s@<>]+@[^\s@<>]+>$|^[^\s@<>]+@[^\s@<>]+$/, {
    message: 'MAIL_FROM needs an email address, like "Pollen <onboarding@resend.dev>"',
  })
  MAIL_FROM: string = 'Pollen <no-reply@localhost>';

  @ValidateIf((env: EnvironmentVariables) => !!env.REDIS_URL)
  @Matches(/^rediss?:\/\/\S+$/, { message: 'REDIS_URL must be a redis:// or rediss:// URL' })
  REDIS_URL?: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig;
}
