import { Logger, StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { appConfig } from './config/app.config.js';

/** Bootstrap only: create the app, apply global setup, listen. */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new StandardSchemaValidationPipe());
  // Lets the app react to SIGTERM (ECS/EKS/Lambda-less containers) and close cleanly.
  app.enableShutdownHooks();

  const config = app.get(appConfig.KEY);
  await app.listen(config.port);

  new Logger('Bootstrap').log(
    `${config.serviceName} v${config.version} listening on port ${config.port} (${config.environment})`,
  );
}

await bootstrap();
