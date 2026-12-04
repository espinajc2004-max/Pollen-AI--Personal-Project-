import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, minutes } from '@nestjs/throttler';
import { AppCacheModule } from './cache/app-cache.module.js';
import { CommonModule } from './common/common.module.js';
import { type EnvironmentVariables, validate } from './config/env.validation.js';
import { DatabaseModule } from './db/database.module.js';
import { ActivityModule } from './modules/activity/activity.module.js';
import { AuthThrottlerGuard } from './modules/auth/guards/auth-throttler.guard.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { DocumentsModule } from './modules/documents/documents.module.js';
import { FlashcardsModule } from './modules/flashcards/flashcards.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { NotesModule } from './modules/notes/notes.module.js';
import { PracticesModule } from './modules/practices/practices.module.js';
import { ScheduleModule } from './modules/schedule/schedule.module.js';
import { UsersModule } from './modules/users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate, ignoreEnvFile: process.env.NODE_ENV === 'test' }),
    DatabaseModule,
    AppCacheModule,
    ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 100 }]),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>) => ({
        session: {
          absoluteTtl: '14d',
          idleTtl: '3d',
          trustedOrigins: [config.get('FRONTEND_URL', { infer: true })],
        },
        accessToken: {
          key: config.get('JWT_SECRET', { infer: true }),
          issuer: config.get('API_URL', { infer: true }),
          audience: 'mobile-app',
          ttl: '15m',
        },
        emailVerification: { url: `${config.get('FRONTEND_URL', { infer: true })}/verify-email` },
        passwordReset: { url: `${config.get('FRONTEND_URL', { infer: true })}/reset-password` },
      }),
    }),
    CommonModule,
    UsersModule,
    AuthModule,
    HealthModule,
    PracticesModule,
    FlashcardsModule,
    ScheduleModule,
    DocumentsModule,
    NotesModule,
    ActivityModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: AuthThrottlerGuard }],
})
export class AppModule {}
