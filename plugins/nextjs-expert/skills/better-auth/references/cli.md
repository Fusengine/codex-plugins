---
name: cli
description: Command-line interface for generating schema, secrets, and database migrations
when-to-use: generate schema, create migrations, generate secrets, database setup, integration setup
keywords: CLI, generate, migrate, secret, schema generation, database setup, bunx
priority: high
requires: installation.md, server-config.md
related: installation.md, adapters/prisma.md, adapters/drizzle.md
---

# Better Auth CLI

## When to Use

- Generate database schema from auth config
- Push schema changes to database
- Generate secure secrets
- Integrate with Prisma/Drizzle migrations

## Why Use CLI

| Task | Command |
|------|---------|
| Initial setup | `generate` |
| Schema changes | `generate` (any ORM) or `migrate` (built-in Kysely adapter) |
| New secret | `secret` |

## Commands

> Since Better Auth 1.5 the CLI is the standalone `auth` package (`npx auth@latest …`),
> replacing `@better-auth/cli` (slated for deprecation). Extra commands: `init`, `info`,
> `check`, `create-admin`, `upgrade`.

### Generate Schema

```bash
bunx auth@latest generate
```

Options:
```bash
--config <path>    # Path to auth config (default: search for auth.ts, see Config Auto-Detection)
--output <path>    # File to write the schema to, or a folder (a default file name is used inside it)
--adapter <name>   # Schema generator: prisma | drizzle | kysely (default: from config)
--dialect <type>   # Database dialect (postgresql, mysql, sqlite) — required with --adapter drizzle
```

### Push Schema

```bash
bunx auth@latest migrate
```

`migrate` applies the schema directly and only works with the built-in Kysely adapter (a `pg`, `mysql2` or SQLite database passed to `betterAuth`). With Prisma or Drizzle, run `generate` and apply the result with your ORM's migration tool.

### Generate Secret

```bash
bunx auth@latest secret
```

Output:
```
BETTER_AUTH_SECRET=a1b2c3d4e5f6...
```

## Prisma Integration

```bash
# Generate Prisma schema additions
bunx auth@latest generate --output prisma/schema.prisma

# Then run Prisma migrate
bunx prisma migrate dev
```

## Drizzle Integration

```bash
# Generate Drizzle schema
bunx auth@latest generate --output src/db/auth-schema.ts

# Then run Drizzle push
bunx drizzle-kit push
```

## Config Auto-Detection

The CLI looks for `auth.ts` (also `.tsx`, `.js`, `.jsx`, `auth.server.ts`, `auth/index.ts`) in `./`, `./utils`, `./lib`, `./lib/server`, `./server`, `./server/auth` and `./auth`, and in the same folders under `src/` and `app/`.

A module layout such as `modules/auth/src/services/auth.ts` is not searched; pass it explicitly:
```bash
bunx auth@latest generate --config ./modules/auth/src/services/auth.ts
```

## Environment

```bash
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=your-secret
```
