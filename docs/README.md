# Documentation

Architecture and engineering guidelines for `report-generation-api`. The project is small on purpose (a practice ground for AWS DVA-C03), but it is built the way a larger service would be, so each concern has one home.

Each document starts with a **Status** line:

- **Applies now**: the code already follows it.
- **Applies when ...**: a rule to follow as soon as that capability (database, auth, queues) is added.

| Document | Covers |
| --- | --- |
| [architecture.md](architecture.md) | Folder structure, layering, module rules, where types/DTOs/tests go, how to add a feature |
| [engineering-principles.md](engineering-principles.md) | SOLID, KISS, DRY, idempotent logic, fail fast |
| [api-design.md](api-design.md) | REST conventions, status codes, input validation |
| [error-handling.md](error-handling.md) | Exceptions, the error response body, what never leaks |
| [authorization.md](authorization.md) | Authentication, permissions, scoping and ownership |
| [database.md](database.md) | Schema design, migrations, queries and transactions |
| [concurrency-and-events.md](concurrency-and-events.md) | Versioning, side effects, background jobs, events and queues |
| [security.md](security.md) | Secrets, tokens, headers, least privilege, logging hygiene |
| [logging-observability.md](logging-observability.md) | Structured logs, health checks, metrics |
| [testing.md](testing.md) | Test pyramid, tooling, quality gates |
| [configuration-and-deployment.md](configuration-and-deployment.md) | Env config, containers, AWS deployment pitfalls |
| [git-and-review.md](git-and-review.md) | Commit conventions, review checklist, pitfalls to avoid |
