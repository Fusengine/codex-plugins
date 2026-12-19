---
name: community-adapters
description: Community-maintained adapters for serverless, edge, and specialized database platforms
when-to-use: serverless platforms, edge functions, managed services, turso, planetscale, neon, d1
keywords: community adapters, turso, planetscale, neon, supabase, d1, cloudflare, edge, serverless
priority: medium
requires: installation.md, server-config.md
related: adapters/prisma.md, adapters/drizzle.md, concepts/database.md
---

# Better Auth Community Adapters

## When to Use

- Serverless database platforms
- Edge-compatible databases
- Managed database services
- Custom database requirements

## Why Community Adapters

| Built-in | Community |
|----------|-----------|
| Standard databases | Specialized platforms |
| Self-managed | Managed services |
| Traditional hosting | Edge/serverless |
| General purpose | Optimized for platform |

## How Platforms Connect

There are no `@better-auth/turso`, `@better-auth/d1`, `@better-auth/neon`, `@better-auth/planetscale`, `@better-auth/supabase` or `@better-auth/xata` packages. Better Auth reaches these platforms through [Kysely](https://kysely.dev/) dialects: pass `database: { dialect, type }`. The browsable list of community adapters is at https://www.better-auth.com/docs/adapters/community-adapters.

| Platform | Kysely dialect | `type` |
|----------|----------------|--------|
| Turso (libSQL) | `@libsql/kysely-libsql` | `"sqlite"` |
| Cloudflare D1 | pass the D1 binding directly (or `kysely-d1`) | detected |
| PlanetScale | `kysely-planetscale` | `"mysql"` |
| Neon | `kysely-neon` (or a `pg` pool) | `"postgres"` |
| Supabase | a `pg` pool on the Supabase connection string | `"postgres"` |
| Xata | `@xata.io/kysely` | `"postgres"` |
| CockroachDB | `prismaAdapter` or a `pg` pool | `"postgres"` |

More dialects: https://www.better-auth.com/docs/adapters/other-relational-databases

## Turso Example

```typescript
import { betterAuth } from "better-auth"
import { LibsqlDialect } from "@libsql/kysely-libsql"

export const auth = betterAuth({
  database: {
    dialect: new LibsqlDialect({
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN
    }),
    type: "sqlite"
  }
})
```

## Cloudflare D1 Example

Better Auth detects a D1 binding and wraps it in a D1 dialect. Build the instance per request, where the binding is available:

```typescript
import { betterAuth } from "better-auth"

export function createAuth(env: { DB: D1Database }) {
  return betterAuth({
    database: env.DB
  })
}
```

D1 has no interactive transactions, so plugins that need them (SCIM) cannot run on it.

## Creating Custom Adapter

Use `createAdapterFactory`; see `guides/database-adapter.md`.

## Contributing Adapters

1. Build the adapter with `createAdapterFactory` and publish it as its own package
2. Test it against a real Better Auth instance (sign up, sign in, sessions)
3. Open a pull request on `better-auth/better-auth` to add it to the community list
