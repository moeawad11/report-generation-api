# Concurrency, Consistency and Events

**Status:** applies when the API accepts writes, runs background jobs or uses queues (SQS, SNS, EventBridge).

## Concurrency and consistency

- Edits carry the version the client saw (`version` field or `ETag`/`If-Match`). A stale version is rejected with `409`, never silently overwritten.
- Side effects (events, notifications, emails) run after the transaction commits, not inside it. A rolled-back write must not leave a published event. When the write and the event must not diverge, use a transactional outbox.
- Background jobs (schedulers, polling consumers, report generation workers) are idempotent. Running the same job twice gives the same result.
- Start heavy work after the server is listening. A blocking call in `onApplicationBootstrap` delays every request.
- Never block the event loop. CPU-heavy work (rendering large PDFs, big transforms) goes to a worker (queue consumer, `worker_threads`, or a separate Lambda/ECS task). Stream large payloads instead of building them in memory.

## Events and integrations

- Event, queue and stream names come from shared constants. Never hard-code them.
- Every event handler is wrapped in try/catch so one malformed message doesn't stop the consumer.
- Handlers dedupe by event ID. SQS standard queues, SNS and EventBridge can deliver a message more than once.
- Configure a dead-letter queue and a sensible visibility timeout (longer than the handler's worst-case run time) for every SQS consumer.
- Every external call has a timeout, and retries use backoff with a cap (for example 5 seconds after a failed poll). Don't retry in a tight loop.
