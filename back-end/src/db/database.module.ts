import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { EnvironmentVariables } from '../config/env.validation.js';

@Module({
  imports: [
    DrizzleModule.forRootAsync({
      useFactory: (config: ConfigService<EnvironmentVariables, true>) => ({
        drizzle,
        connection: config.getOrThrow('DATABASE_URL', { infer: true }),
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
