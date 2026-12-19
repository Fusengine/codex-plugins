---
name: database-adapter
description: Guide to creating custom database adapters
when-to-use: custom database, unsupported database, adapter development
keywords: adapter, custom database, database integration, adapter api
priority: low
requires: server-config.md, concepts/database.md
related: concepts/database.md, adapters/prisma.md
---

# Better Auth Custom Database Adapter

## When to Use

- Unsupported database backends
- Custom data layer requirements
- Proprietary database systems
- Contributing community adapters

## Why Custom Adapters

| Wait for support | Build adapter |
|------------------|---------------|
| Blocked on maintainers | Immediate use |
| Generic implementation | Optimized for your DB |
| No control | Full customization |
| Dependency | Self-sufficient |

## Adapter Interface

Build adapters with `createAdapterFactory` from `better-auth/adapters`. The factory handles schema mapping, custom id generation, JSON and date conversion and joins; you only write the database calls. Every function receives the physical `model` (table) name and already-cleaned `where` clauses.

```typescript
import { createAdapterFactory } from "better-auth/adapters"

interface MyDatabase {
  insert(table: string, record: Record<string, unknown>): Promise<Record<string, unknown>>
  find(table: string, opts: { where?: unknown; limit?: number; offset?: number; orderBy?: unknown }): Promise<Record<string, unknown>[]>
  update(table: string, where: unknown, values: Record<string, unknown>): Promise<Record<string, unknown> | null>
  updateMany(table: string, where: unknown, values: Record<string, unknown>): Promise<number>
  remove(table: string, where: unknown): Promise<number>
  count(table: string, where?: unknown): Promise<number>
}

export const myAdapter = (db: MyDatabase) =>
  createAdapterFactory({
    config: {
      adapterId: "my-adapter",        // Required: unique id
      adapterName: "My Adapter",
      usePlural: false,               // Table names are singular
      supportsJSON: false,
      supportsDates: true,
      supportsBooleans: true,
      supportsNumericIds: false
    },
    adapter: () => ({
      async create({ model, data }) {
        return (await db.insert(model, data)) as typeof data
      },
      async findOne({ model, where }) {
        const [row] = await db.find(model, { where, limit: 1 })
        return (row ?? null) as never
      },
      async findMany({ model, where, limit, offset, sortBy }) {
        return (await db.find(model, { where, limit, offset, orderBy: sortBy })) as never
      },
      async update({ model, where, update }) {
        return (await db.update(model, where, update as Record<string, unknown>)) as never
      },
      async updateMany({ model, where, update }) {
        return db.updateMany(model, where, update)
      },
      async delete({ model, where }) {
        await db.remove(model, where)
      },
      async deleteMany({ model, where }) {
        return db.remove(model, where)
      },
      async count({ model, where }) {
        return db.count(model, where)
      }
    })
  })
```

## Usage

```typescript
import { betterAuth } from "better-auth"
import { myAdapter } from "./my-adapter"

export const auth = betterAuth({
  database: myAdapter(myDatabaseInstance)
})
```

## Required Tables

The factory resolves the physical names (`user`, `session`, `account`, `verification` by default); plugins add their own tables.

```typescript
// user
{ id, name, email, emailVerified, image, createdAt, updatedAt }

// session
{ id, userId, token, expiresAt, ipAddress, userAgent, createdAt, updatedAt }

// account (OAuth and credentials)
{ id, userId, providerId, accountId, accessToken, refreshToken, idToken,
  accessTokenExpiresAt, refreshTokenExpiresAt, scope, password, createdAt, updatedAt }

// verification
{ id, identifier, value, expiresAt, createdAt, updatedAt }
```

Optional native operations (`consumeOne`, `incrementOne`) give atomic one-time actions and counters; implement them natively when your database can (for example `DELETE ... RETURNING`).

## Testing

Run the whole auth flow against your adapter in your test runner:

```typescript
import { betterAuth } from "better-auth"

const auth = betterAuth({
  database: myAdapter(testDb),
  emailAndPassword: { enabled: true }
})

const { user } = await auth.api.signUpEmail({
  body: { email: "jane@example.com", password: "password123", name: "Jane" }
})
// then sign in, read the session, and sign out
```

## Publishing

```json
{
  "name": "better-auth-adapter-mydb",
  "peerDependencies": { "better-auth": "^1.7.0" }
}
```
