import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3000'),
  API_VERSION: z.string().default('v1'),

  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.string().transform(Number).default('5432'),
  DB_USER: z.string().default('postgres'),
  DB_PASSWORD: z.string().default('postgres'),
  DB_NAME: z.string().default('etl_db'),
  DB_POOL_MAX: z.string().transform(Number).default('10'),
  DB_POOL_MIN: z.string().transform(Number).default('2'),

  EXTERNAL_API_URL: z.string().default('https://jsonplaceholder.typicode.com'),
  EXTERNAL_API_KEY: z.string().optional(),
  EXTERNAL_API_TIMEOUT: z.string().transform(Number).default('5000'),
  CIRCUIT_BREAKER_THRESHOLD: z.string().transform(Number).default('5'),
  CIRCUIT_BREAKER_TIMEOUT: z.string().transform(Number).default('30000'),

  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('60000'),
  RATE_LIMIT_MAX: z.string().transform(Number).default('100'),

  UPLOAD_MAX_FILE_SIZE: z.string().transform(Number).default('52428800'),
  UPLOAD_DIR: z.string().default('uploads'),

  WS_CORS_ORIGIN: z.string().default('*'),

  LOG_LEVEL: z.string().default('info'),
});

const parsed = configSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const config = parsed.data;
