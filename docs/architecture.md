# Architecture

**Status:** applies now.

## Overview

A NestJS modular monolith. The root module composes infrastructure modules (config) and feature modules (health, and later reports). Each feature is a self-contained folder; shared concerns live in `config/` and `common/`.

## Layering

```
Controller  ->  Service (application)  ->  Repository / SDK client (infrastructure)  ->  data store / AWS service
                       |
                 Pure functions (no I/O)
```

- **Controllers** parse input, declare permissions and delegate. No business rules, no queries.
- **Services** own use cases: transactions, rule checks, orchestration. They know nothing about HTTP (no `Request`/`Response`).
- **Pure functions** do calculations with no database or network access and are tested without mocks.
- **Repositories** own queries (or SDK calls such as DynamoDB/S3). Services don't build query strings.
- Controllers never inject a database client directly.
- A module never imports another module's repositories or internals. It uses that module's exported service or an event.

## Folder structure

```
src/
├── main.ts                     Bootstrap only: create app, shutdown hooks, listen
├── app.module.ts               Composition root: infrastructure + feature modules, APP_FILTER, APP_PIPE
├── config/                     Infrastructure: env validation + typed config
│   ├── app-config.module.ts
│   ├── app.config.ts           registerAs('app') namespace; the only place reading process.env
│   ├── env.schema.ts           zod schema, validated at boot
│   └── types/                  AppConfig
├── common/                     Cross-cutting building blocks (no business rules)
│   ├── filters/                One exception filter = one error body
│   └── types/                  ErrorResponseBody
└── health/                     Feature module
    ├── health.module.ts
    ├── controllers/            HTTP only
    ├── services/               Use cases / business logic
    ├── dto/                    API contracts (request/response classes or schemas)
    └── types/                  Types and interfaces for this feature
test/
├── unit/                       Mirrors src/ (unit/health/services/health.service.spec.ts)
└── e2e/                        Full-app tests through HTTP (*.e2e-spec.ts)
docs/                           This folder
```

## Conventions

- **One module per feature**, never per technical layer. Inside a feature, files are grouped by role (`controllers/`, `services/`, `dto/`, `types/`, later `repositories/`).
- **Types folder**: type aliases and interfaces live in a `types/` folder next to the code that owns them, in files named `*.types.ts`. Feature types in `src/<feature>/types/`, shared ones in `src/common/types/`, config ones in `src/config/types/`. Classes with behaviour (services, DTO classes with mappers) do not go there.
- **DTOs vs types**: a DTO is the API contract (what crosses HTTP). A type is an internal shape. Keep them separate so the contract can change without touching the domain, and the reverse. Map between them in the controller (or a mapper), never return an internal type directly.
- **Config**: read `process.env` only in `src/config`. Services receive typed values with `@Inject(appConfig.KEY)` typed as `AppConfig`.
- **Naming**: `health.module.ts`, `health.controller.ts`, `health.service.ts`, `health-response.dto.ts`, `health.types.ts`, `health.service.spec.ts`.
- **No barrel files** (`index.ts` re-exports) inside the app: they make circular imports easy.
- **Imports end in `.js`** (the project is ESM).
- **Exports**: a module exports as little as possible. Its `exports` list is its public API.
- **No catch-all `SharedModule`**. Pure helpers go in plain files, providers with dependencies go in a small focused module.

## Request lifecycle

```
HTTP request
  -> global pipe, APP_PIPE (StandardSchemaValidationPipe validates @Body/@Query/@Param schemas)
  -> controller (maps input, calls one service method, maps result to DTO)
  -> service (rules, orchestration)
  -> repository / AWS SDK wrapper
  <- response, or an exception caught by AllExceptionsFilter -> shared error body
```

## Adding a feature (for example `reports`)

1. Create `src/reports/` with `reports.module.ts` and `controllers/`, `services/`, `dto/`, `types/` (add `repositories/` when persistence arrives).
2. Put zod schemas or DTOs for each use case in `dto/`: separate create, update and response shapes.
3. Wrap each AWS SDK client (S3, SQS, DynamoDB) in its own small provider, injected through a token, so services can be unit-tested with a stub.
4. Add new env vars (`AWS_REGION`, bucket names, queue URLs) to `src/config/env.schema.ts` and expose them through a typed config namespace.
5. Import the new module in `AppModule`.
6. Add unit specs under `test/unit/reports/` mirroring `src/reports/`, and an e2e spec in `test/e2e/`.
7. Update the docs if you introduce a new convention.

## What not to build yet

CQRS, ports-and-adapters layers, repositories wrapping repositories, microservices. Start with module, controller, service and (when needed) repository. Add structure when a feature needs it.
