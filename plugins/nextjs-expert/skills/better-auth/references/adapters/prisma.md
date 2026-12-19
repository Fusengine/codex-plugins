---
name: prisma
description: Use Prisma ORM for type-safe database operations with Better Auth
when-to-use: existing prisma setup, type-safe queries, multiple database support, schema-first development
keywords: Prisma, adapter, type-safe, schema, migrations, ORM, database adapter, postgresql, mysql, sqlite
priority: high
requires: installation.md, server-config.md
related: adapters/drizzle.md, adapters/mongodb.md, concepts/database.md
---

# Prisma Adapter

## When to Use

- Existing Prisma setup in project
- Type-safe database queries needed
- Multiple database support required
- Schema-first development

## Why Prisma

| Raw SQL | Prisma |
|---------|--------|
| Manual types | Auto-generated |
| No migrations | Schema migrations |
| Error-prone | Type-safe queries |
| No relation handling | Relation support |

## Installation

```bash
bun add @better-auth/prisma-adapter @prisma/client@7 @prisma/adapter-pg@7
bun add -d prisma@7
```

## Configuration

```typescript
// lib/auth.ts
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { prisma } from "./prisma"  // Prisma 7 client with driver adapter (see singleton below)

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql" // or "mysql", "sqlite"
  })
})
```

## Generate Schema

```bash
bunx auth@latest generate --config ./modules/auth/src/services/auth.ts
bunx prisma migrate dev --name init
```

## Required Tables

The core tables (illustrative — always regenerate with `auth generate`, which also adds your
plugins' models). Accounts are recognized by `providerId` + `accountId`; the account schema is
the same as in 1.6 (1.7.0 to 1.7.2 added a required `issuer` column that 1.7.3 removed):

```prisma
model User {
  id            String    @id
  name          String
  email         String    @unique
  emailVerified Boolean   @default(false)
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @default(now()) @updatedAt
  sessions      Session[]
  accounts      Account[]

  @@map("user")
}

model Session {
  id        String   @id
  userId    String
  token     String   @unique
  expiresAt DateTime
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("session")
}

model Account {
  id                    String    @id
  userId                String
  providerId            String
  accountId             String
  accessToken           String?
  refreshToken          String?
  idToken               String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  password              String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("account")
}

model Verification {
  id         String   @id
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @default(now()) @updatedAt

  @@map("verification")
}
```

## Prisma Client Singleton

```typescript
// lib/prisma.ts — Prisma 7: generated client path + required driver adapter
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client"

const globalForPrisma = globalThis as { prisma?: PrismaClient }
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}
```

## With Plugins

Some plugins require additional tables. Run generate after adding plugins:

```bash
bunx auth@latest generate --config ./modules/auth/src/services/auth.ts
bunx prisma migrate dev
```
