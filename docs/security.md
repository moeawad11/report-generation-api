# Security and Privacy

**Status:** secrets, logging and least-privilege rules apply now; the rest applies when auth and public access are added.

- No secrets in code or committed files. Read them from validated environment variables, and in AWS inject them from Secrets Manager or SSM Parameter Store (ECS task `secrets`, Lambda extensions or init code). `.env` is git-ignored; `.env.example` holds names only.
- Prefer IAM roles (task role, Lambda execution role, instance profile) over long-lived access keys. Never put AWS credentials in env files or images.
- Give each service only the cloud and database permissions it uses (least privilege): scope IAM policies to specific actions and resource ARNs, for example `s3:PutObject` on one bucket prefix rather than `s3:*`.
- Hash passwords with bcrypt or argon2. Store only a hash of each refresh token. Rotate refresh tokens on use; a reused token ends the session, except for a short grace window that lets parallel requests finish. (Skip all of this if Cognito owns sign-in.)
- Set security headers (Helmet), restrict CORS to an allow-list, and rate-limit authentication endpoints (`@nestjs/throttler`).
- Encrypt data at rest and in transit (S3 SSE, RDS encryption, HTTPS at the load balancer). Generated report files are served through short-lived pre-signed URLs, not public buckets.
- Never log tokens, passwords, personal data or full request bodies. Redact fields before logging.
- Never trust client-supplied roles, scope IDs, prices or quantities without a server-side check.
