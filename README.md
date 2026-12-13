# report-generation-api

NestJS backend for a report generation service, built as a hands-on playground for the AWS Certified Developer – Associate (DVA-C03) exam. For now it only exposes a health endpoint; AWS services (S3, SQS, DynamoDB/RDS, Lambda, etc.) get layered in feature by feature.

## Getting started

```bash
npm install
cp .env.example .env     # already created on first setup
npm run start:dev        # http://localhost:3000/health
```

| Script | Purpose |
| --- | --- |
| `npm run start:dev` | Run with watch mode |
| `npm run build` / `npm run start:prod` | Compile to `dist/` and run it |
| `npm test` | Unit tests (`test/unit/**/*.spec.ts`) |
| `npm run test:e2e` | End-to-end tests (`test/e2e/*.e2e-spec.ts`) |
| `npm run typecheck` | Type check `src/` and `test/` |
| `npm run lint` / `npm run format` | oxlint / prettier |

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Liveness check: status, service name, version, environment, uptime, timestamp |

## Structure and separation of concerns

Full rules and engineering guidelines are in [docs/](docs/README.md).

```
src/
├── main.ts                      Bootstrap only: create app, shutdown hooks, listen
├── app.module.ts                Composition root: infrastructure + feature modules, APP_FILTER, APP_PIPE
├── config/                      Infrastructure: env validation (zod) + typed appConfig namespace
│   └── types/                   AppConfig
├── common/                      Cross-cutting building blocks
│   ├── filters/                 One exception filter = one error body
│   └── types/                   ErrorResponseBody
└── health/                      Feature module, grouped by role
    ├── health.module.ts
    ├── controllers/             HTTP only: routes, status codes, model -> DTO mapping
    ├── services/                Use cases / business logic, no HTTP knowledge
    ├── dto/                     API contracts (request/response shapes)
    └── types/                   Types and interfaces (HealthStatus, ...)
test/
├── unit/                        Mirrors src/ (unit/health/services/health.service.spec.ts, ...)
└── e2e/                         Full-app tests through HTTP (*.e2e-spec.ts)
docs/                            Architecture and engineering guidelines (start at docs/README.md)
```

Rules followed:

- **Controllers** do HTTP only (routing, status codes, mapping). **Services** hold the logic and know nothing about HTTP.
- **Types vs DTOs**: internal types/interfaces live in `types/` folders, API contracts in `dto/`, so one can change without breaking the other.
- **One module per feature**, never per technical layer (no top-level `controllers/` or `services/`).
- **Config** is read only in `src/config`, validated at startup; services receive typed values via `@Inject(appConfig.KEY)`.
- **Cross-cutting concerns** (error shape, logging) live in dedicated building blocks, not in features.

## Adding a feature (e.g. reports)

1. Create `src/reports/` with `reports.module.ts` and `controllers/`, `services/`, `dto/`, `types/` subfolders (add `repositories/` when persistence arrives), plus matching specs under `test/unit/reports/`.
2. For persistence, add a repository class in `repositories/`; the service calls the repository, never the DB client directly.
3. Wrap each AWS SDK client (S3, SQS, ...) in its own small provider/module so services can be tested with a stub, and add any new env vars (`AWS_REGION`, bucket names) to `src/config/env.schema.ts`.
4. Import the new module in `AppModule`.

## Environment variables

| Variable | Default | Notes |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test` or `production` |
| `PORT` | `3000` | |
| `SERVICE_NAME` | `report-generation-api` | |
| `APP_VERSION` | `0.0.1` | |

Never commit `.env`; it is git-ignored. Use `.env.example` as the template.
