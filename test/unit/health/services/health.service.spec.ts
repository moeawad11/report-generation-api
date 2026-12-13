import type { AppConfig } from '../../../../src/config/types/app-config.types.js';
import { HealthService } from '../../../../src/health/services/health.service.js';

describe('HealthService', () => {
  const config: AppConfig = {
    environment: 'test',
    port: 3000,
    serviceName: 'report-generation-api',
    version: '1.2.3',
  };

  it('reports an ok status with service metadata from config', () => {
    const service = new HealthService(config);

    const result = service.check();

    expect(result).toMatchObject({
      status: 'ok',
      service: 'report-generation-api',
      version: '1.2.3',
      environment: 'test',
    });
    expect(result.uptimeSeconds).toBeGreaterThanOrEqual(0);
    expect(result.checkedAt).toBeInstanceOf(Date);
  });
});
