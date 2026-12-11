import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { appConfig } from './app.config.js';
import { validateEnv } from './env.schema.js';

/**
 * Infrastructure module: loads .env, validates it and exposes typed config namespaces.
 * Global so feature modules can inject config without re-importing it.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      validate: validateEnv,
    }),
  ],
})
export class AppConfigModule {}
