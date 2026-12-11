import { z } from 'zod';

/**
 * Shape of the environment variables the app understands.
 * Validated once at startup so a bad config fails fast instead of at runtime.
 * Add AWS-related variables here as they are introduced (AWS_REGION, bucket names, ...).
 */
export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  SERVICE_NAME: z.string().min(1).default('report-generation-api'),
  APP_VERSION: z.string().min(1).default('0.0.1'),
});

export type Env = z.infer<typeof envSchema>;

/** Used by ConfigModule's `validate` option. Returns the parsed (coerced + defaulted) env. */
export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}
