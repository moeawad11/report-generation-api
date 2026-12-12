# CI/CD and Environments

**Status:** target. No pipeline exists yet.

## Environments

- Only `dev` (optional), `staging` and `production`.
- Each environment has isolated configuration, secrets and infrastructure, with no shared mutable state. Separate AWS accounts are preferred.
- Non-production environments never use production data directly. Anonymise sensitive data.
- Production access is restricted, least-privilege and audited.

## Branch to environment mapping

| Branch | Action | Environment |
| --- | --- | --- |
| feature branch | CI only | none |
| merge to `develop` | deploy | staging |
| merge to `main` | deploy after manual approval | production |

Today the project uses feature branches merged straight into `main`, with no `develop` branch and no automatic deploys. Introduce `develop` when there is a staging environment to deploy to.

## Pipeline stages (in this order, none skipped)

1. **Install** from the lockfile (`npm ci`).
2. **Lint** and format check. Fail on violations.
3. **Test**: unit and e2e, with a minimum coverage threshold.
4. **Build**: reproducible compile.
5. **Package**: backend image or Lambda ZIP tagged with the commit SHA; for infrastructure, a Terraform plan artifact.
6. **Security checks**: dependency vulnerability scan and secret scanning at minimum.
7. **Deploy** the packaged artifact, then run the post-deploy health check.

## Rules

- Pipeline configuration lives in the repository.
- The same artifact is promoted from staging to production.
- Production requires manual approval, and nothing bypasses it.
- Once the pipeline exists, no deploys from local machines and no infrastructure changes outside it.
- Every stage is logged with actionable failure messages.

For DVA-C03 practice, AWS CodePipeline with CodeBuild, CodeDeploy and a manual approval action covers these. GitHub Actions with protected environments is the alternative.
