import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';

const client = new DynamoDBClient({});
const documentClient = DynamoDBDocumentClient.from(client);

const reports = process.env.REPORTS_TABLE_NAME;
if (!reports) {
  console.error('Missing configuration: REPORTS_TABLE_NAME is not set');
}

export const handler = async (event: APIGatewayProxyEventV2) => {
  // TO-DO
};
