---
name: safeql
description: SafeQL ESLint plugin for type-safe raw SQL with Prisma 7 ($queryRaw, $executeRaw)
when-to-use: Raw SQL validation, type safety for custom queries, SQL linting
keywords: safeql, ts-safeql, eslint, sql-validation, type-safety, raw-queries, typescript
priority: high
requires: /plugins/nextjs-expert/skills/prisma-7/references/installation.md
related: /plugins/nextjs-expert/skills/prisma-7/references/typescript.md
---

# SafeQL - SQL Type Validation

SafeQL is an ESLint plugin (`@ts-safeql/eslint-plugin`). It checks every raw SQL template literal against your real PostgreSQL schema and fixes the missing type annotation for you. PostgreSQL only. It works in the editor through the ESLint extension and in CI through `eslint`. There is no `safeql` npm package, VS Code extension or CLI to install.

Sources: https://safeql.dev/guide/getting-started.html, https://safeql.dev/compatibility/prisma.html (read 2026-12-12).

## Installation

```bash
bun add -D @ts-safeql/eslint-plugin libpg-query
```

Peer dependencies: ESLint 9 or 10, `libpg-query` 13.2.5+, `@typescript-eslint/utils` 8+. Set up ESLint with typescript-eslint first (type information is required, so enable `projectService`).

## Setup (ESLint flat config)

```js
// eslint.config.js
import safeql from "@ts-safeql/eslint-plugin/config"
import { defineConfig } from "eslint/config"

export default defineConfig(
  // ... your typescript-eslint config
  {
    languageOptions: {
      parserOptions: { projectService: true },
    },
  },
  safeql.configs.connections({
    // Either a live database...
    databaseUrl: process.env.DATABASE_URL,
    // ...or a migrations folder (SafeQL builds a shadow database from the .sql files)
    // migrationsDir: "prisma/migrations",
    targets: [
      // lint prisma.$queryRaw`...` and prisma.$executeRaw`...`
      { tag: "prisma.+($queryRaw|$executeRaw)", transform: "{type}[]" },
    ],
  }),
)
```

`defineConfig` ships with ESLint 9.22+. On an older ESLint 9, export a plain array of the same config objects. Options (`connections`, `targets`, `migrationsDir`, `useConfigFile`) are documented at https://safeql.dev/api/. Do not commit credentials: read the URL from the environment.

## Raw Query Validation (Prisma 7)

The client is generated into the project and connects through a driver adapter. The SafeQL configuration is the same as on Prisma 6.

```typescript
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "./generated/prisma/client"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

// Error: column "idd" does not exist
prisma.$queryRaw`SELECT idd FROM users`

// Error: Query is missing type annotation (auto-fixable by eslint --fix)
prisma.$queryRaw`SELECT id FROM users`

// OK
prisma.$queryRaw<{ id: number }[]>`SELECT id FROM users`
```

With `transform: "{type}[]"` the annotation SafeQL writes is the row type, and the transform wraps it in an array, which matches what `$queryRaw` returns.

## Complex Query Example

```typescript
const users = await prisma.$queryRaw<
  { id: number; email: string; postCount: number }[]
>`
  SELECT u.id, u.email, COUNT(p.id)::int AS "postCount"
  FROM "User" u
  LEFT JOIN "Post" p ON p."authorId" = u.id
  WHERE u.status = ${status}
  GROUP BY u.id, u.email
  ORDER BY "postCount" DESC
  LIMIT 10
`
```

Prisma model names are case sensitive in PostgreSQL: quote them (`"User"`), or map them with `@@map` in the schema.

## What SafeQL Catches

- Unknown tables, columns or functions
- Invalid SQL syntax
- A missing or wrong result type annotation (fixed by `eslint --fix`)

## Best Practices

1. **Run it in CI** - `bunx eslint .` fails on any invalid query
2. **Keep the schema reachable** - the database or the migrations folder must match the Prisma schema
3. **Use typed results** - let `--fix` write the annotation, then name the type
4. **Prefer Prisma Client or TypedSQL first** - keep raw SQL for what they cannot express
5. **Never interpolate identifiers** - only values go in `${}`; Prisma binds them as parameters

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Rule reports nothing | Check the `tag` pattern matches your call (`prisma.$queryRaw`) and `projectService` is on |
| Connection error | Verify `DATABASE_URL`, or switch to `migrationsDir` |
| Schema drift | Re-run migrations on the database SafeQL points at |

Prisma's own walkthrough (PostGIS example): https://www.prisma.io/docs/orm/v7/prisma-client/using-raw-sql/safeql
