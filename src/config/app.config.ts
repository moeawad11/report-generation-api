import { registerAs } from '@nestjs/config';
import { validateEnv } from './env.schema.js';

/**
 * Typed `app` configuration namespace.
 * Inject with `@Inject(appConfig.KEY) config: ConfigType<typeof appConfig>`.
 * `process.env` is only read here, parsed and defaulted by `validateEnv`,
 * so services receive properly typed values (e.g. `port` is a number).
 */
export const appConfig = registerAs('app', () => {
  const env = validateEnv(process.env);
  return {
    environment: env.NODE_ENV,
    port: env.PORT,
    serviceName: env.SERVICE_NAME,
    version: env.APP_VERSION,
  };
});
