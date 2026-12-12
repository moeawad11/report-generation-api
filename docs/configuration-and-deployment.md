# Configuration and Deployment

**Status:** configuration applies now; deployment rules apply when you containerise or deploy.

## Configuration

- All configuration comes through `@nestjs/config`, validated by a zod schema at boot (`src/config/env.schema.ts`). Invalid or missing values stop the process.
- `process.env` is read only in `src/config`. Services get typed values through `AppConfig`.
- Module options come from config (`forRootAsync({ inject, useFactory })`), not `process.env` inline.
- Keep one environment file per deployment target locally. Never commit the real ones; commit `.env.example`.

## Containers

- One image per service, built with a multi-stage Dockerfile, running as a non-root user. Build with `npm ci` and run `node dist/main`.
- Handle `SIGTERM` (already enabled with `app.enableShutdownHooks()`) so ECS/EKS can drain connections on deploy.

## Deploying to AWS (pitfalls)

- **Lambda**: `aws lambda update-function-configuration --environment ...` **replaces the whole set** of environment variables. Any variable you omit is deleted. Read the current configuration first and merge.
- **ECS**: each task definition revision is immutable. Deploy a new revision with the new image and keep `environment` and `secrets` entries unless you intend to change them.
- Don't pass an unexpanded shell variable (such as `$VAR`) to a deploy command. Check that it is set first (`echo "${VAR:?not set}"`).
- Run database migrations as an explicit step before the new version receives traffic.
- Verify a production database with read-only queries before and after a change.
- Point load balancer health checks at `/health`.
