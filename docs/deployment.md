# Deployment

**Status:** applies when you containerise or deploy. There is no pipeline yet.

## Where the project is now

The first AWS target is `GET /health` on API Gateway and Lambda, built with Terraform and applied by hand from your machine. That is deliberate while learning. The rules on pipelines, approvals and "no local deploys" in [ci-cd.md](ci-cd.md) are the target, not the current state.

## Safety rules

- Deployments cause no downtime. Never replace every instance at once.
- Deploy versioned, immutable artifacts tagged with the commit SHA. Never a mutable tag such as `latest`.
- Build once and deploy that same artifact to each environment. Never rebuild per environment.
- Run a post-deploy health check. An unhealthy version must not receive traffic.
- No breaking API change without backward compatibility.

## Strategies

**Rolling (default).** New instances pass health checks before receiving traffic, and old ones stop only after replacements are healthy. On ECS set `minimumHealthyPercent = 100` and `maximumPercent = 200`.

**Blue/green.** Use it instead of rolling when the release is high-risk, rollback must be instant, traffic is high, or schema or infrastructure changes are involved. Run the new version beside the old one, shift traffic in a controlled way (not all at once unless approved), validate before full cutover, and remove the old version only after validation.

**On Lambda** the same ideas map to published versions and an alias: shift alias weight gradually, or use CodeDeploy canary and linear deployments. Rollback is pointing the alias back.

## Compatibility during a rollout

Old and new code run at the same time, so both combinations must work:

```
old app + new schema   supported
new app + old schema   supported
new app requires the new schema immediately   not allowed
```

Migrations are backward compatible and deployable separately from the application (see [database.md](database.md)).

## Health checks

- They confirm the application is fully started, answer within a few seconds and are deterministic.
- They are wired into the load balancer or orchestrator, and repeated failures trigger rollback where supported.
- `GET /health` is the liveness check. Verify critical dependencies (database, cache, required external services) in a readiness or post-deploy check once they exist (see [logging-observability.md](logging-observability.md)).

## Rollback (mandatory)

- Uses a previous versioned artifact and its previous configuration (task definition revision, Lambda version).
- Needs no code change and no rebuild.
- Is a single step, through the pipeline once one exists.
- A change is not done until you know how to roll it back.

## Containers and ECS

**Applies when** the NestJS app runs on ECS.

- One image per service, built with a multi-stage Dockerfile, running as a non-root user. Build with `npm ci`, run `node dist/main`.
- Handle `SIGTERM` (already enabled with `app.enableShutdownHooks()`) so in-flight requests finish during a deploy.
- The service is stateless, scales horizontally, listens on port 3000 and exposes `GET /health`.
- Fargate by default. Production services sit behind an ALB with a target group.
- Each task definition sets CPU and memory limits, takes configuration from SSM and secrets from Secrets Manager, and logs to CloudWatch.
- Configure auto scaling on CPU, memory or request count.

## Pitfalls

- `aws lambda update-function-configuration --environment ...` **replaces the whole set** of environment variables. Read the current configuration first and merge.
- ECS task definition revisions are immutable. Deploy a new revision and keep the `environment` and `secrets` entries unless you intend to change them.
- Don't pass an unexpanded shell variable to a deploy command. Check that it is set first (`echo "${VAR:?not set}"`).
- Run database migrations as an explicit step before the new version receives traffic.
- Verify a production database with read-only queries before and after a change.

## Before production

- Monitoring and alerts exist (see [logging-observability.md](logging-observability.md)): error rate, latency, request count, failed health checks and failed deployments. Every alert has an owner and is actionable.
- A runbook covers how to deploy and validate, how to roll back and verify it, and how to debug common failures.
