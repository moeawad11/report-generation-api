import { Controller, Get } from '@nestjs/common';
import { HealthResponseDto } from '../dto/health-response.dto.js';
import { HealthService } from '../services/health.service.js';

/** HTTP layer only: delegates to the service and maps the model to the response DTO. */
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  check(): HealthResponseDto {
    return HealthResponseDto.fromModel(this.healthService.check());
  }
}
