---
name: drizzle
description: Lightweight Drizzle ORM integration with Better Auth for edge runtime compatibility
when-to-use: lightweight ORM, edge functions, SQL-like syntax preference, existing drizzle setup
keywords: Drizzle, adapter, lightweight, edge-first, ORM, sql-like, typescript schema, migration
priority: high
requires: installation.md, server-config.md
related: adapters/prisma.md, adapters/mongodb.md, concepts/database.md
---

# Drizzle Adapter

## When to Use

- Lightweight ORM preference
- SQL-like syntax preferred
- Edge runtime compatibility
- Existing Drizzle setup

## Why Drizzle

| Prisma | Drizzle |
|--------|---------|
| Schema file | TypeScript schema |
| Heavy runtime | Lightweight |
| Query abstraction | SQL-like |
| Edge limitations | Edge-first |

## Installation

```bash
bun add drizzle-orm drizzle-kit
```

## Configuration

```typescript
// lib/auth.ts
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { db } from "@/server/db"

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg" // or "mysql", "sqlite"
  })
})
```

## Schema Definition

Prefer generating the schema (`bunx auth@latest generate --adapter drizzle --dialect postgresql --output src/db/auth-schema.ts`), which also adds the tables of your plugins. The core tables look like this (model names are singular: `user`, `session`, `account`, `verification`):

```typescript
// server/db/schema.ts
import { pgTable, text, timestamp, boolean } from "drizzle-orm/pg-core"

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull()
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull()
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  providerId: text("providerId").notNull(),
  accountId: text("accountId").notNull(),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull()
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull()
})
```

## With Schema Mapping

The adapter looks tables up by model name. Pass `schema` when your exports are named differently (for example plural names, or with `usePlural: true`):

```typescript
import { user, session, account, verification } from "@/server/db/schema"

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification }
  })
})
```

## Database Client

```typescript
// server/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
})

export const db = drizzle(pool, { schema })
```

## Generate Migrations

```bash
bunx drizzle-kit generate
bunx drizzle-kit migrate
```
