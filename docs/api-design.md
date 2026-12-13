# API Design and Input Validation

**Status:** conventions apply now; examples marked later apply when the endpoint exists.

## REST conventions

- Resources are plural nouns (`/reports`). Use a sub-path action only when the operation is not a plain update (`POST /reports/:id/cancel`). Operational endpoints such as `GET /health` are the exception.
- Status codes: `201` create, `200` read/update, `202` accepted for async work (for example a report queued for generation), `400` invalid input, `401` unauthenticated, `403` out-of-scope or missing permission, `404` missing resource, `409` conflict or stale version.
- A `GET` never changes state. A read endpoint that writes is a bug.
- Every list endpoint is paginated with a capped `limit`. Never return an unbounded result set.
- Document every endpoint (`@nestjs/swagger`) with operation summary and response types once OpenAPI is added. Regenerate the document after each change and keep any client's generated types in step with it.
- Breaking changes need a migration path. Don't remove or rename a field a client still reads. Version the API (`app.enableVersioning()`) before the first external client.

## Input validation

- The global `StandardSchemaValidationPipe` is registered in `AppModule` (`APP_PIPE`), so e2e tests run it too. Every request body, query and param declares a zod schema: `@Body({ schema })`, `@Query({ schema })`, `@Param('id', { schema })`.
- Define separate schemas per use case (create, update, query) in the feature's `dto/`. Don't reuse one shape for input, output and storage.
- IDs use `z.uuid()`. Normalise case where clients may send upper case.
- Numbers have explicit bounds (`.min()`, `.max()`). Path and query values arrive as strings, so use `z.coerce.number()`. Enums use `z.enum([...])`.
- Booleans in query strings use `z.stringbool()`. `z.coerce.boolean()` treats `"false"` as `true`.
- Dates are ISO strings. Reject impossible dates, not only malformed ones.
- Use `z.strictObject()` where unknown keys should be rejected, `z.object()` where they should be stripped. Decide per schema and be consistent.
- Mutually exclusive fields are checked explicitly with `.refine()`.
- Scope fields (tenant or owner IDs) are required wherever data is scoped, so authorization always has a value to check.
- Shape (types, lengths, formats) is validated in the schema. Rules that need data ("name already taken", "over quota") are checked in the service.
