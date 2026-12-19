---
name: upgrade-from-v6
description: Upgrading a Prisma 6 app to Prisma 7 - what breaks, in which order to fix it, how to check each step
when-to-use: Moving an existing project from Prisma ORM 6 (or earlier) to 7
keywords: upgrade, migrate, v6, v7, breaking changes, prisma-client, driver adapter, prisma.config.ts, esm
priority: high
requires: installation.md
related: prisma-config.md, driver-adapters.md, cli-reference.md, middleware.md, prisma-postgres.md
---

# Upgrade from Prisma 6 to 7

Official guide: https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7 (read 2026-12-12). It also links an AI migration prompt: https://www.prisma.io/docs/ai/prompts/prisma-7. Checks marked "tried" were run with the Prisma CLI 7.10.1.

Do not upgrade a MongoDB project: Prisma 7 has no MongoDB support (see `mongodb.md`). This page keeps the project on 7; Prisma 8 is a release candidate with its own guide.

## Order of work

| Step | Change | Check |
|------|--------|-------|
| 1. Runtime | Node 20.19 or newer, TypeScript 5.4 or newer. Set `"type": "module"` in `package.json` and, in `tsconfig.json`, `module: "ESNext"`, `moduleResolution: "bundler"` | `node -v`, `tsc -v` |
| 2. Packages | `bun add @prisma/client@7 @prisma/adapter-pg@7` and `bun add -d prisma@7` (adapter for your database: see `driver-adapters.md`) | `bunx prisma@7 version` shows 7.x |
| 3. Generator | `provider = "prisma-client"` and a required `output` path. `prisma-client-js` still generates in 7.10.1 (tried, into `node_modules`) but the official guide says it will be removed | `prisma validate` |
| 4. Datasource | Remove `url`, `directUrl`, `shadowDatabaseUrl` from the schema: 7.10.1 refuses them with P1012 (tried). Put the URL in `prisma.config.ts` (`datasource.url`, `shadowDatabaseUrl`). A former `directUrl` becomes `datasource.url`, because the CLI uses that URL for migrations | `prisma validate` |
| 5. Environment | Prisma 7 no longer loads `.env` for the CLI: add `import "dotenv/config"` at the top of `prisma.config.ts` | `prisma db pull --print` reaches the database |
| 6. Client | `new PrismaClient({ adapter })`. The `datasources` and `datasourceUrl` options no longer exist (checked in the 7.10.1 generated types) | `tsc --noEmit` |
| 7. Imports | `import { PrismaClient } from "./generated/prisma/client"` instead of `@prisma/client` | `tsc --noEmit` |
| 8. Removed APIs | `prisma.$use` middleware (use `$extends`, see `middleware.md`), `$metrics`, the query-engine environment variables. Both are absent from the 7.10.1 client types | `tsc --noEmit` |
| 9. CLI flows | `migrate dev` and `db push` no longer run `generate` or the seed, and `--skip-generate` / `--skip-seed` are gone. Run `prisma generate` and `prisma db seed` yourself; the seed command moves to `migrations.seed` in the config (tried: `package.json` is ignored). See `cli-reference.md` and `seeding.md` | `prisma generate`, `prisma db seed` |
| 10. Pools | Driver adapters use the pool defaults of the driver, not Prisma 6's: `pg` has no connection timeout (`0`), Prisma 6 used 5 seconds. Set the timeout on the adapter if you see hangs (`connection-limits.md`) | Load test or staging run |
| 11. Accelerate | Accelerate in front of your own database retires on 2026-12-01; never pass an Accelerate URL to a driver adapter (`accelerate.md`, `prisma-postgres.md`) | App connects without `cacheStrategy` |

## Verify the whole upgrade

```bash
bunx prisma@7 validate
bunx prisma@7 generate
bunx prisma@7 migrate status   # needs the database; confirms the migration history is still readable
bunx tsc --noEmit
```

Then run the test suite and one real request per route that touches the database. To stay on 7 afterwards, pin `prisma@7` and `@prisma/client@7` (https://www.prisma.io/docs/orm/release-status).
