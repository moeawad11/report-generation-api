# Engineering Principles

**Status:** applies now.

## SOLID

- **S, single responsibility.** Each class has one reason to change. Controllers map HTTP to use cases, services hold business rules, repositories hold queries.
- **O, open/closed.** Extend through new providers or strategies. Don't change shared guards, filters or base classes to suit one module.
- **I, interface segregation.** Keep service interfaces small. A consumer depends only on the methods it calls.
- **D, dependency inversion.** Across module boundaries and for external systems (S3, SQS, a mailer), depend on an interface injected through a token (`@Inject(TOKENS.X)`), not on a concrete class. Don't create an interface for every class; add one where there is a second implementation or a test seam.

## KISS

- Don't abstract single-use code. Extract a helper when it is used twice or the complexity warrants it.
- Prefer flat, explicit control flow: early returns and named intermediate values over clever chains.

## DRY

- Cross-cutting logic lives once in `src/common/` (guards, filters, decorators, pipes, interceptors).
- Domain formulas (totals, date rules, limits) live once as pure functions, and services reuse them.
- Shared request and response shapes live in the feature's `dto/` or `types/`.

## Idempotent logic

**Applies when** the API accepts writes.

- Every mutation must be safe to retry. Writes from external clients carry an idempotency key (for example `Idempotency-Key` header, stored as `requestKey`). This also matters for AWS: SQS standard queues and Lambda event sources deliver at least once.
- Same key and same payload returns the same response. Same key and a different payload returns `409 Conflict`. Compare a fingerprint (hash) of the request to detect reuse.
- Business calculations are deterministic. Pass the current date in as a parameter instead of reading the clock inside pure logic. (Operational endpoints such as `/health` may read the clock.)

## Fail fast

- Validate configuration at boot with a schema (zod, in `src/config/env.schema.ts`). The process exits on a missing or invalid variable.
- Reject bad input at the boundary. Never let `undefined`, `NaN` or an unvalidated enum reach business logic or a query.
