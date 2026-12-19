---
name: database
description: Understand data model, adapter pattern, tables, and auto-migration in Better Auth
when-to-use: understanding architecture, custom queries, database optimization, admin interfaces
keywords: database concept, data model, tables, adapter pattern, users, sessions, accounts, migrations
priority: medium
requires: server-config.md
related: adapters/prisma.md, adapters/drizzle.md, adapters/mongodb.md, concepts/sessions.md
---

# Better Auth Database Concept

## When to Use

- Understanding data model
- Custom queries on auth data
- Database optimization
- Building admin interfaces

## Core Tables

Default table names are singular and column names are camelCase (rename them with `modelName` and `fields`). Always generate the real schema with `auth generate`; this is the core shape:

```sql
-- user
CREATE TABLE "user" (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  "emailVerified" BOOLEAN NOT NULL DEFAULT FALSE,
  image TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- session
CREATE TABLE "session" (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  "expiresAt" TIMESTAMP NOT NULL,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- account (OAuth and credentials)
CREATE TABLE "account" (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  "providerId" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "idToken" TEXT,
  "accessTokenExpiresAt" TIMESTAMP,
  "refreshTokenExpiresAt" TIMESTAMP,
  scope TEXT,
  password TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- verification (email verification, magic links, password reset)
CREATE TABLE "verification" (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  "expiresAt" TIMESTAMP NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);
```

## Adapter Pattern

A database adapter implements `create`, `findOne`, `findMany`, `update`, `updateMany`, `delete`, `deleteMany` and `count` (the object returned by `createAdapterFactory`'s `adapter` function). Built-in adapters cover Prisma, Drizzle, MongoDB, memory and Kysely (any SQL driver). To write your own, see `guides/database-adapter.md`.

## Auto Migration

```bash
bunx auth@latest generate  # Generate the schema for your ORM, or an SQL file for the built-in Kysely adapter
bunx auth@latest migrate   # Apply to DB (built-in Kysely adapter only; otherwise use your ORM's migration tool)
```

## Plugin Tables

Plugins add their own tables (run `generate` after adding one):
- `twoFactor` - 2FA secrets
- `organization`, `member`, `invitation` (and `team` with teams enabled) - Org data and membership
- `passkey` - WebAuthn credentials
- `ssoProvider` - SSO providers
- `apikey` - API keys
