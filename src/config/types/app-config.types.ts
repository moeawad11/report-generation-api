import type { ConfigType } from '@nestjs/config';
import type { appConfig } from '../app.config.js';

/** Typed `app` configuration namespace, as injected via `@Inject(appConfig.KEY)`. */
export type AppConfig = ConfigType<typeof appConfig>;
