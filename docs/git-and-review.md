# Git and Review

**Status:** applies now.

## Commits

- Messages use `type(scope): summary`, for example `feat(reports): add report request endpoint` or `fix(config): reject non-numeric PORT`, with a body that explains **why**.
- One concern per commit. Don't mix a refactor with a behaviour change.

## Review checklist

- [ ] Scope and permission checks on every new route
- [ ] Validation schema on every new input
- [ ] Idempotency for every new write
- [ ] Migration is additive, or its data risk is stated
- [ ] Tests cover the new rules and the error paths
- [ ] OpenAPI and any generated client types are updated
- [ ] Build, lint, format check and tests pass
- [ ] Docs updated if a convention changed

## Pitfalls to avoid

- Business logic in a controller or a guard.
- Reading another module's tables or importing its internals.
- Editing an applied migration.
- Trusting a client-supplied role, scope ID, price or quantity without a server check.
- A `timestamp` column without a time zone.
- A query (or AWS SDK call) inside a loop (N+1).
- Returning an unbounded list.
- `any` at a service boundary.
- A business calculation that reads `Date.now()` directly.
- Publishing an event before the transaction commits.
- Logging a token, a password or personal data.
