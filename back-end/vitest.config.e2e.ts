import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    hookTimeout: 60_000,
    testTimeout: 30_000,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgres://test:test@localhost:5432/never_used',
      JWT_SECRET: 'test-only-jwt-secret-of-at-least-32-bytes',
      AI_SERVICE_KEY: 'test-only-ai-service-key-of-32-chars',
    },
  },
});
