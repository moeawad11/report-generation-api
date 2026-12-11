/** Domain model: what the service knows about the app's health. Independent of HTTP. */
export type HealthState = 'ok';

export interface HealthStatus {
  status: HealthState;
  service: string;
  version: string;
  environment: string;
  uptimeSeconds: number;
  checkedAt: Date;
}
