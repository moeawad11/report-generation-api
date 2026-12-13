# Testing and Quality Gates

**Status:** applies now.

## Tooling

- **Vitest** (ESM). Mocks are `vi.fn()`, not `jest.fn()`. One test framework for the whole package.
- Unit tests: `npm test`, files `test/unit/**/*.spec.ts`, mirroring `src/`.
- End-to-end tests: `npm run test:e2e`, files `test/e2e/*.e2e-spec.ts`, using Supertest against the real app wiring.

## What to test at each level

- **Pure functions**: unit tests with no mocks. Cover the normal path, edge values, and zero or missing inputs.
- **Services**: unit tests with stubbed repositories and AWS clients. Cover each business rule and each error path.
- **Controllers**: test routing, validation and mapping. Once auth exists, test that a user outside the scope gets `403`, and a user without the permission gets `403` before any service runs.
- **e2e**: the happy path and the error body of each endpoint through HTTP. Keep these few; rules belong in service tests.
- **Real infrastructure for data code** (when a database exists): use Testcontainers (PostgreSQL) or DynamoDB Local / LocalStack for queries, transactions, migrations and concurrency. Mocks do not prove a query is correct.
- **Idempotency** (when writes exist): same key twice returns the same response; same key with a different payload returns `409`.
- **Migrations**: run them up on an empty database and on a copy of the current shape before merging.
- Guard tests that touch a database: the URL must contain a test marker so a test run can never write to a real database.

## Quality gates (before merge)

```
npm run build        # compile src/
npm run typecheck    # type check src/ and test/ (build and Vitest skip test types)
npm run lint         # oxlint
npx prettier --check "src/**/*.ts" "test/**/*.ts"
npm test
npm run test:e2e
```

Don't add a lint-disable comment without a reason on the same line.
