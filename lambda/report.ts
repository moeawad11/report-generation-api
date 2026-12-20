import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { randomUUID } from 'node:crypto';
import { json } from './http.js';
import { createReportSchema } from './schemas/create-report.schema.js';

const client = new DynamoDBClient({});
const documentClient = DynamoDBDocumentClient.from(client);

const tableName = process.env.REPORTS_TABLE_NAME;
if (!tableName) {
  console.error('Missing configuration: REPORTS_TABLE_NAME is not set');
}

export const handler = async (event: APIGatewayProxyEventV2) => {
  if (event.routeKey !== 'POST /reports') {
    return json(404, { message: 'Not found' });
  }

  if (!tableName) {
    return json(500, { message: 'Internal server error' });
  }

  if (!event.body) {
    return json(400, { message: 'Missing body' });
  }

  const raw = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json(400, { message: 'Request body must be valid JSON' });
  }

  const parsed = createReportSchema.safeParse(payload);
  if (!parsed.success) {
    return json(400, {
      message: 'Title must be a nonblank string of at most 120 characters',
    });
  }

  const report = {
    reportId: randomUUID(),
    title: parsed.data.title,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };

  try {
    await documentClient.send(
      new PutCommand({
        TableName: tableName,
        Item: report,
        ConditionExpression: 'attribute_not_exists(reportId)',
      }),
    );
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    console.error(
      JSON.stringify({
        route: event.routeKey,
        requestId: event.requestContext.requestId,
        operation: 'PutItem',
        errorName,
      }),
    );
    return json(500, { message: 'Internal server error' });
  }

  return json(201, report);
};
