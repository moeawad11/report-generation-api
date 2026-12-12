# Authorization

**Status:** applies when authentication is added. There is none yet (only the public `/health`).

Use the first-party `@nestjs/authentication` and `@nestjs/authorization` packages rather than hand-rolling guards. For AWS practice, Amazon Cognito is a natural identity provider; the API then validates its JWTs.

## Rules

- Every route is protected by default through a global authentication guard. Opt out only with `@Public()`, and justify each use in review. `/health` will be the first `@Public()` route.
- Declare permissions per route (`@Can(...)` / a permissions decorator). Grant the smallest permission that works. Sensitive reads get their own permission instead of reusing a broad one.
- Scope by tenant or owner on the server. Endpoints take the scope ID explicitly, and a guard rejects IDs outside the token's scope. An empty scope means no access.
- Scope by ownership when a role needs it (a user sees only their own reports). Keep the rule in one helper and use it everywhere.
- Trust only server-issued identity. Roles and scopes come from the verified token. Never from a client-supplied field.
- Permissions and roles are data. Add a seed or migration entry for each new permission, and grant it explicitly.
- Route-level checks live in guards. Record-level checks ("is this *your* report?") live in the service after loading the record. Business rules never live in a guard.
- A user outside the scope gets `403`; a user without the permission gets `403` before any service code runs.
