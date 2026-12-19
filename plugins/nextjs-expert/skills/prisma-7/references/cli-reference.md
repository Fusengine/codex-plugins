---
name: cli-reference
description: Prisma 7 CLI commands reference
when-to-use: Running Prisma CLI commands
keywords: CLI, prisma, migrate, generate, db, studio, push
priority: medium
requires: installation.md
related: migrations.md, prisma-config.md
---

# CLI Reference

Prisma CLI commands for Prisma 7.

## Generate

```bash
# Generate Prisma Client from schema
# Output: src/generated/prisma (defined in schema.prisma)
bunx prisma generate

# Watch mode: regenerate on schema changes
# Useful for development workflow
bunx prisma generate --watch

# Custom schema location
bunx prisma generate --schema ./custom/schema.prisma
```

---

## Migrate

```bash
# Create migration from schema changes and apply it (development)
# Stores in: prisma/migrations/[timestamp]_add_users/migration.sql
bunx prisma migrate dev --name add_users

# Create migration only without applying (for review)
# Review before running in production
bunx prisma migrate dev --create-only

# Apply all pending migrations (production safe)
# Reads from: prisma/migrations/
bunx prisma migrate deploy

# Reset database: drop + re-apply all migrations
# v7: seeding is never automatic, run `bunx prisma db seed` afterwards
# WARNING: Destructive - development only (--force skips the confirmation prompt)
bunx prisma migrate reset

# Check migration status and pending migrations
bunx prisma migrate status

# Mark migration as applied/rolled back (for recovery)
bunx prisma migrate resolve --applied "20240101000000_init"
bunx prisma migrate resolve --rolled-back "20240101000000_init"

# Generate SQL diff: from the schema file to the database of the config file
# (v7 flags: --from-schema / --to-schema, --from-config-datasource /
#  --to-config-datasource, --from-migrations / --to-migrations, --from-empty / --to-empty)
bunx prisma migrate diff \
  --from-schema ./prisma/schema.prisma \
  --to-config-datasource \
  --script
```

---

## Database

```bash
# Push schema without migration
bunx prisma db push

# Accept data loss
bunx prisma db push --accept-data-loss

# Pull schema from database
bunx prisma db pull

# Run seed script
bunx prisma db seed

# Execute SQL
bunx prisma db execute --file ./script.sql
```

## Local Prisma Postgres and platform

```bash
# Local Prisma Postgres (PGlite); Prisma ORM 7 CLI only, `prisma dev` means something else in 8
bunx prisma@7 dev
bunx prisma@7 dev ls      # list local servers (also: start, stop, rm)

# Prisma Data Platform service status (the only `platform` subcommand in the 7 CLI docs)
bunx prisma@7 platform status
```

More on Prisma Postgres: `prisma-postgres.md`. CLI v7 reference: https://www.prisma.io/docs/orm/v7/reference/prisma-cli-reference. To stay on 7, use `prisma@7` (or the `prev` tag) and `@prisma/client@7`: https://www.prisma.io/docs/orm/release-status.

---

## Studio

```bash
# Open Prisma Studio
bunx prisma studio

# Custom port
bunx prisma studio --port 5556

# Custom browser
bunx prisma studio --browser firefox
```

---

## Schema

```bash
# Format schema
bunx prisma format

# Validate schema
bunx prisma validate
```

---

## Introspect

```bash
# Generate schema from existing database
bunx prisma db pull

# Print to stdout
bunx prisma db pull --print
```

---

## Version

```bash
# Check version
bunx prisma version
bunx prisma -v

# JSON output
bunx prisma version --json
```

---

## Common Options

| Option | Description |
|--------|-------------|
| `--schema` | Custom schema path |
| `--config` | Custom path to the Prisma config file |
| `--url` | Override `datasource.url` of the config file (`migrate dev`, `db push`, `db pull`, `studio`) |

`db push` and `migrate dev` no longer generate the client or run the seed in v7: run `prisma generate` (and `prisma db seed`) yourself.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Database connection string |
| `DIRECT_URL` | Convention only: a direct connection that your `prisma.config.ts` reads |
| `PRISMA_SCHEMA_ENGINE_BINARY` | Custom schema engine |
| `DEBUG` | Enable debug logging |

`PRISMA_QUERY_ENGINE_BINARY` and the other query-engine variables were removed in v7 (Rust-free client).

---

## package.json Scripts

```json
{
  "scripts": {
    "db:generate": "bunx prisma generate",
    "db:push": "bunx prisma db push",
    "db:migrate": "bunx prisma migrate dev",
    "db:deploy": "bunx prisma migrate deploy",
    "db:studio": "bunx prisma studio",
    "db:seed": "bunx prisma db seed",
    "db:reset": "bunx prisma migrate reset",
    "postinstall": "bunx prisma generate"
  }
}
```

The seed command is configured in the config file (`migrations.seed`), not in `package.json`:

```typescript
// prisma.config.ts (prisma7.config.ts on 7.10+)
import { defineConfig } from 'prisma/config'

export default defineConfig({
  migrations: { seed: 'bun run prisma/seed.ts' },
})
```
