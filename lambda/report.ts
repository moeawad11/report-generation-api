import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
} from '@aws-sdk/lib-dynamodb';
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

const getReport = async (event: APIGatewayProxyEventV2) => {
  if (!tableName) {
    return json(500, { message: 'Internal server error' });
  }

  const reportId = event.pathParameters?.id;

  if (!reportId) {
    return json(400, { message: 'Missing report id' });
  }

  try {
    const { Item } = await documentClient.send(
      new GetCommand({
        TableName: tableName,
        Key: { reportId },
        ConsistentRead: true,
      }),
    );

    if (!Item) return json(404, { message: 'Item not found' });

    return json(200, Item);
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    console.error(
      JSON.stringify({
        route: event.routeKey,
        requestId: event.requestContext.requestId,
        operation: 'GetItem',
        errorName,
      }),
    );
    return json(500, { message: 'Internal server error' });
  }
};

const createReport = async (event: APIGatewayProxyEventV2) => {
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

    if (errorName === 'ConditionalCheckFailedException') {
      return json(409, { message: 'Report could not be created' });
    }

    return json(500, { message: 'Internal server error' });
  }

  return json(201, report);
};

export const handler = async (event: APIGatewayProxyEventV2) => {
  switch (event.routeKey) {
    case 'POST /reports':
      return createReport(event);
    case 'GET /reports/{id}':
      return getReport(event);
    default:
      return json(404, { message: 'Not found' });
  }
};
