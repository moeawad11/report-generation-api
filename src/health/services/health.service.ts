import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { appConfig } from '../../config/app.config.js';
import type { HealthStatus } from '../models/health.model.js';

@Injectable()
export class HealthService {
  constructor(
    @Inject(appConfig.KEY)
    private readonly config: ConfigType<typeof appConfig>,
  ) {}

  /**
   * Liveness check: "is the process up and serving?".
   * Later, add readiness checks here (database, S3, SQS...) behind a separate endpoint.
   */
  check(): HealthStatus {
    return {
      status: 'ok',
      service: this.config.serviceName,
      version: this.config.version,
      environment: this.config.environment,
      uptimeSeconds: Math.floor(process.uptime()),
      checkedAt: new Date(),
    };
  }
}
