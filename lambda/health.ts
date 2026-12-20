import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { json } from './http.js';

export const handler = async (event: APIGatewayProxyEventV2) => {
  console.log(`Route: ${event.routeKey}`);

  return json(200, { status: 'ok' });
};
