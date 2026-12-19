---
name: prisma-postgres
description: Prisma Postgres (managed PostgreSQL), create-db, local prisma dev, connection strings, serverless driver, Query Insights, REST API
when-to-use: Starting a database for a Prisma 7 app, choosing pooled or direct connection strings, edge runtimes, moving off Accelerate or Optimize
keywords: prisma postgres, create-db, prisma dev, pglite, pooled, direct, adapter-ppg, query insights, rest api
priority: high
requires: installation.md
related: accelerate.md, connection-pooling.md, driver-adapters.md, optimization.md, mcp-server.md
---

# Prisma Postgres

Prisma Postgres is Prisma's managed PostgreSQL (version 17) behind PgBouncer pooling, with autoscaling and no cold starts. To an application it is a regular PostgreSQL database behind a connection string, so it works with Prisma ORM 7 through the usual `@prisma/adapter-pg`, and with any other Postgres client.

This page is a map, not a copy of the Prisma docs: each line gives the fact and the official page. Facts below were read on the official site on 2026-12-12; plans, limits and prices change, so open the linked page before relying on a number.

Prisma ORM 8 is still a release candidate and has its own docs. For ORM 7 pages use the `/orm/v7` and `/v7/` paths of the docs, install the CLI as `prisma@7` (or the `prev` tag) and the client as `@prisma/client@7` (https://www.prisma.io/docs/orm/release-status).

## Get a database

| Need | Command or page |
|------|-----------------|
| A temporary database with no account | `npx create-db@latest` prints a `postgres://` connection string. `--json` for agents, `--env .env` writes `DATABASE_URL` and `CLAIM_URL`. Unclaimed databases are deleted after 72 hours: claim it with a Prisma account to keep it (https://www.prisma.io/docs/postgres/npx-create-db) |
| A local database for development | `npx prisma@7 dev` runs Prisma Postgres locally (PGlite). `prisma dev ls`, `start`, `stop`, `rm` manage the local servers. In the Prisma ORM 8 CLI `prisma dev` does something else, so pin 7 (https://www.prisma.io/docs/local-development/postgres) |
| Import a database you already have | `pg_dump` / `pg_restore` from PostgreSQL or MySQL (https://www.prisma.io/docs/v7/prisma-postgres/import-from-existing-database-postgresql, https://www.prisma.io/docs/v7/prisma-postgres/import-from-existing-database-mysql) |
| Create one from the CLI inside a project | https://www.prisma.io/docs/v7/prisma-postgres/from-the-cli |
| Next.js on Vercel | Add it from the Vercel Marketplace: it sets `DATABASE_URL` and `DATABASE_URL_POOLED` (https://www.prisma.io/docs/guides/postgres/vercel) |

## Connection strings

Every database has two strings: a pooled one for application traffic and a direct one for migrations and admin tools. In the Prisma config file put the direct URL in `datasource.url` (see `prisma-config.md`), and give the pooled URL to the driver adapter at runtime. Pooling runs PgBouncer in transaction mode; limits apply per database (https://www.prisma.io/docs/postgres/database/connecting-to-your-database, https://www.prisma.io/docs/postgres/database/connection-pooling).

Edge or TCP-constrained runtimes (only `fetch` and `WebSocket`) use the serverless driver: `@prisma/adapter-ppg` with Prisma ORM, `@prisma/ppg` for raw SQL. Conventional Node.js or Bun runtimes use pooled TCP with `@prisma/adapter-pg` (https://www.prisma.io/docs/postgres/database/serverless-driver).

## Operating it

- **Extensions:** standard PostgreSQL extensions, enabled with `CREATE EXTENSION IF NOT EXISTS vector;`. Prisma ORM does not model extension types such as `vector`: use customized migrations plus raw SQL or TypedSQL (https://www.prisma.io/docs/postgres/database/postgres-extensions).
- **Backups:** daily snapshots on paid plans, only on days with activity, kept 7 or 30 days depending on the plan; restore into a new database (https://www.prisma.io/docs/postgres/database/backups).
- **Query Insights replaces Prisma Optimize:** slow-query inspection is built into Prisma Postgres at no extra cost; it does not rewrite queries or schema for you (https://www.prisma.io/docs/query-insights).
- **Caching:** Prisma Postgres has no query cache of its own and query caching is not on the roadmap (see the Accelerate section of `accelerate.md`).
- **REST API:** projects, databases and workspaces are managed with `https://api.prisma.io/v1` and a service token from the Console (https://www.prisma.io/docs/rest-api). The former "Management API" pages describe this API.
- **Coding agents:** the remote MCP server can create databases, change the schema, run SQL and restore a backup into a new database (`mcp-server.md`).
- **Studio:** Prisma Studio reads PostgreSQL, MySQL and SQLite (`studio.md`).

## Moving off Accelerate

Accelerate in front of your own database retires on 2026-12-01. Hosted Accelerate connections to Prisma Postgres (`prisma+postgres://accelerate.prisma-data.net`) keep working after that date, with at least 30 days' notice before any new cutoff. The change is only how the app connects: pooled TCP or the serverless driver, and every Accelerate caching API (`cacheStrategy`) must be removed first, because nothing replaces it (https://www.prisma.io/docs/accelerate, https://www.prisma.io/docs/postgres/database/switch-from-accelerate).
