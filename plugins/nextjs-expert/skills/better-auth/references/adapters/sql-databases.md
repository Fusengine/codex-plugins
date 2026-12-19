---
name: sql-databases
description: Direct SQL database drivers for PostgreSQL, MySQL, SQLite without ORM overhead
when-to-use: direct database access, orm overhead reduction, specific database features, simple setup
keywords: SQL, PostgreSQL, MySQL, SQLite, direct driver, pool, kysely, raw sql, lightweight
priority: medium
requires: installation.md, server-config.md
related: adapters/prisma.md, adapters/drizzle.md, concepts/database.md
---

# Better Auth SQL Adapters

## When to Use

- Direct database driver access
- No ORM overhead needed
- Specific database features
- Simple setup without dependencies

## Why Direct SQL

| ORM | Direct SQL |
|-----|------------|
| Extra dependency | Driver only |
| Query abstraction | Full control |
| ORM overhead | Minimal footprint |
| Learning curve | SQL knowledge |

## PostgreSQL

```bash
bun add pg
```

```typescript
import { betterAuth } from "better-auth"
import { Pool } from "pg"

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

export const auth = betterAuth({
  database: pool
})
```

### Custom Schema
Set the PostgreSQL `search_path` on the connection to use an `auth` schema instead of `public`. Create the schema and grant the role access before running the CLI migration.

```typescript
export const auth = betterAuth({
  database: new Pool({
    connectionString: process.env.DATABASE_URL,
    options: "-c search_path=auth"
  })
})
```

## MySQL

```bash
bun add mysql2
```

```typescript
import { betterAuth } from "better-auth"
import mysql from "mysql2/promise"

const pool = mysql.createPool(process.env.DATABASE_URL!)

export const auth = betterAuth({
  database: pool
})
```

## SQLite

```bash
bun add better-sqlite3
```

```typescript
import { betterAuth } from "better-auth"
import Database from "better-sqlite3"

const db = new Database("auth.db")

export const auth = betterAuth({
  database: db
})
```

## Kysely (Universal)

```bash
bun add kysely
```

```typescript
import { betterAuth } from "better-auth"
import { PostgresDialect } from "kysely"
import { Pool } from "pg"

// Pass a Kysely dialect and its type; Better Auth builds the Kysely instance itself
export const auth = betterAuth({
  database: {
    dialect: new PostgresDialect({ pool: new Pool({ connectionString: process.env.DATABASE_URL }) }),
    type: "postgres"
  }
})
```

To share an existing `Kysely` instance, use `kyselyAdapter(db, { type: "postgres" })` from the `@better-auth/kysely-adapter` package.

Supported Kysely dialects: PostgreSQL, MySQL, SQLite, MS SQL Server.

## Environment Variables

```bash
# PostgreSQL
DATABASE_URL=postgresql://user:pass@localhost:5432/myapp

# MySQL
DATABASE_URL=mysql://user:pass@localhost:3306/myapp

# SQLite
DATABASE_URL=file:./auth.db
```
