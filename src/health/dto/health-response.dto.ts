import type { HealthStatus } from '../models/health.model.js';

/** API contract for GET /health. Kept separate from the domain model so the two can evolve independently. */
export class HealthResponseDto {
  status: string;
  service: string;
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;

  static fromModel(model: HealthStatus): HealthResponseDto {
    const dto = new HealthResponseDto();
    dto.status = model.status;
    dto.service = model.service;
    dto.version = model.version;
    dto.environment = model.environment;
    dto.uptimeSeconds = model.uptimeSeconds;
    dto.timestamp = model.checkedAt.toISOString();
    return dto;
  }
}
