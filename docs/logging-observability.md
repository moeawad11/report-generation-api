# Logging and Observability

**Status:** `Logger` per class applies now; the rest applies as the service grows.

- Use a Nest `Logger` per class (`new Logger(MyService.name)`). Never `console.log`.
- Structured logs (JSON) in deployed environments. Every line carries the request or trace ID. CloudWatch Logs Insights can then query by field.
- Business events log at `info`. Failures log at `error` with a stable error code. Don't log per row inside a loop.
- Don't log request bodies, tokens or personal data (see [security.md](security.md)).
- `GET /health` is a liveness check: "is the process up?". Add a separate readiness check (database, S3, SQS reachable) when dependencies exist, and point load balancer target-group health checks at the right one. Consider `@nestjs/terminus` for readiness indicators.
- Expose metrics so a failing dependency is visible without reading logs: CloudWatch metrics or EMF for AWS, or Prometheus (`prom-client`) if scraped.
- Use AWS X-Ray or OpenTelemetry for distributed tracing across the API, queues and workers when there is more than one hop.
