# Configuration

**Status:** applies now.

- All configuration comes through `@nestjs/config`, validated by a zod schema at boot (`src/config/env.schema.ts`). Invalid or missing values stop the process.
- `process.env` is read only in `src/config`. Services get typed values through `AppConfig`.
- Module options come from config (`forRootAsync({ inject, useFactory })`), not `process.env` inline.
- Keep one environment file per deployment target locally, mirroring the deployed variable names. Never commit the real ones; commit `.env.example`.
- Configuration is externalised per environment. Never hardcode it, and never share secrets between environments (see [infrastructure.md](infrastructure.md)).
