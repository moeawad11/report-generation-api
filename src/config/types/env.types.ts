import type { z } from 'zod';
import type { envSchema } from '../env.schema.js';

/** Parsed (coerced and defaulted) environment variables. */
export type Env = z.infer<typeof envSchema>;
