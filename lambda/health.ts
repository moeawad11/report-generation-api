export const handler = async (event: { routeKey?: string }) => {
  console.log(`Route: ${event.routeKey}`);

  return {
    statusCode: 200,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ status: 'ok' }),
  };
};
