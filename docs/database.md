# Database

**Status:** applies when persistence is added. There is no database yet.

Pick the store for the practice goal (for example DynamoDB for report metadata, RDS PostgreSQL for relational data, S3 for generated files). The rules below are written for a relational store; the ownership, pagination and consistency rules carry over to DynamoDB.

## Ownership and design

- A module owns its tables (or one schema per module). Only the owning module writes to them.
- Primary keys are UUIDs. Foreign keys are indexed. Columns used in `WHERE` or `ORDER BY` are indexed when the table grows. Access patterns drive DynamoDB key design, so write them down first.
- Use `timestamptz` for every timestamp. A plain `timestamp` column silently skews expiry times across time zones.
- Store money and quantities as integers in the smallest unit, or as `numeric`. Never as floats.
- Use the database to enforce uniqueness and invariants (unique indexes, check constraints, DynamoDB conditional writes), not only application code.
- Redis/ElastiCache is a cache, never the source of truth. Anything that must persist and be queried lives in the primary store.

## Migrations

- Each schema change is a new, timestamp-prefixed migration. Never edit a migration that has been applied anywhere.
- Keep schema changes and data changes in separate migrations so each can be reviewed and reverted.
- Write both `up` and `down` where the change is reversible. State in the file when it isn't.
- Run migrations as an explicit step before the new version receives traffic. Never `synchronize: true` outside throwaway local use.

## Queries and transactions

- Multi-row changes run in one transaction.
- Read models that span several queries use `REPEATABLE READ` so the result is a consistent snapshot.
- Writes that touch shared capacity take a lock scoped to the owner or tenant, not the whole table.
- Load related rows in batches, not one query per row inside a loop (N+1). The same applies to AWS SDK calls: use `BatchGetItem`, `Promise.all` with a cap, or a single query.
- Every list query is paginated with a capped `limit`.
- Use query parameters for every value from outside the process. Never build SQL by concatenating input.
- Data access lives in repositories. Services don't build queries, and never return ORM entities or raw rows directly from a controller.
