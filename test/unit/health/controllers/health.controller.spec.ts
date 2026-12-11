import { HealthController } from '../../../../src/health/controllers/health.controller.js';
import type { HealthService } from '../../../../src/health/services/health.service.js';

describe('HealthController', () => {
  it('maps the service model to the response DTO', () => {
    const checkedAt = new Date('2026-01-01T00:00:00.000Z');
    const healthService = {
      check: vi.fn().mockReturnValue({
        status: 'ok',
        service: 'svc',
        version: '0.0.1',
        environment: 'test',
        uptimeSeconds: 5,
        checkedAt,
      }),
    } as unknown as HealthService;

    const result = new HealthController(healthService).check();

    expect(result).toEqual({
      status: 'ok',
      service: 'svc',
      version: '0.0.1',
      environment: 'test',
      uptimeSeconds: 5,
      timestamp: '2026-01-01T00:00:00.000Z',
    });
  });
});
