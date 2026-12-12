# Infrastructure

**Status:** applies to Terraform work in `infra/` now. Items marked *target* come later.

## Terraform

- Infrastructure is defined in Terraform and reproducible. Avoid manual AWS changes to anything Terraform manages.
- Review every change with `terraform plan` before applying.
- Commit `.tf` files and `.terraform.lock.hcl`. Never commit `.terraform/`, `*.tfstate*`, saved plan files or generated ZIPs.
- No secrets in Terraform files. State can contain sensitive values, so treat it as sensitive.
- Separate environment-specific values into variables.
- Name resources `<project>-<environment>-<purpose>` and tag every one with `project`, `environment` and `owner` (the provider's `default_tags` does this).
- *Target:* remote state in S3 with locking (`use_lockfile = true`; DynamoDB-based locking is deprecated in recent Terraform versions). Local state is acceptable only for the learning lab.
- *Target:* apply through the pipeline rather than from a laptop.
- *Target,* when a second environment appears:

```
infra/
├── modules/<name>/   main.tf, variables.tf, outputs.tf (reusable, nothing hardcoded)
└── envs/
    ├── dev/
    ├── staging/
    └── prod/
```

Until then a flat `infra/` folder (`providers.tf`, `iam.tf`, `lambda.tf`, `api.tf`) is enough.

## IAM and access

- Roles and short-lived credentials, not long-lived access keys. Never use the root account or share IAM users.
- One role per service, named `<project>-<env>-<service>-role`, scoped to specific actions and resource ARNs. No `*` without a written reason.
- Elevated access is temporary and revoked after use. CloudTrail records changes.
- *Target:* engineers assume a role per account.

## Secrets and parameters

- SSM Parameter Store for non-sensitive configuration, Secrets Manager for secrets.
- Name them `/<project>/<environment>/<key>`.
- A service reads only its own entries. Inject at runtime (ECS task definition, Lambda environment or fetch at start).
- Rotation must not need a code change.

## Networking (target, for ECS and databases)

- A VPC per environment with public and private subnets.
- Only load balancers are public. ECS tasks and databases sit in private subnets, with a NAT gateway only if they need outbound internet.
- Security groups are explicit and least-privilege. No `0.0.0.0/0` without a reason.
- Services talk over private networking. Route 53 for DNS.

## Region and cost

- One primary region (the lab uses `eu-north-1`). No multi-region unless required.
- Untagged resources make cost invisible. Destroy lab resources you no longer need.
