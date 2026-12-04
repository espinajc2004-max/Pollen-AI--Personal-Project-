import { Logger, Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import type KeyvRedis from '@keyv/redis';
import { createKeyv } from '@keyv/redis';
import { CACHE } from '../common/constants.js';
import type { EnvironmentVariables } from '../config/env.validation.js';

@Module({
  imports: [
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: async (config: ConfigService<EnvironmentVariables, true>) => {
        const url = config.get('REDIS_URL', { infer: true });
        if (!url) return { ttl: CACHE.ttl };
        const redis = createKeyv(
          { url, disableOfflineQueue: true },
          { namespace: CACHE.namespace, connectionTimeout: CACHE.connectTimeout },
        );
        await (redis.store as KeyvRedis<unknown>).getClient().catch((err: unknown) => {
          throw new Error(`Can't connect to Redis (REDIS_URL) within ${CACHE.connectTimeout} ms`, { cause: err });
        });
        const logger = new Logger('Cache');
        redis.on('error', (err: unknown) => logger.warn(`Redis: ${err instanceof Error ? err.message : String(err)}`));
        return { ttl: CACHE.ttl, stores: [redis] };
      },
    }),
  ],
})
export class AppCacheModule {}
