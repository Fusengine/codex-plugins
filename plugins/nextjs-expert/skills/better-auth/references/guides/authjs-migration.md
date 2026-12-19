---
name: authjs-migration
description: Migrate from NextAuth/Auth.js to Better Auth, with the table-name trap that drops the old tables
when-to-use: nextauth migration, auth.js migration, switching from next-auth
keywords: NextAuth, Auth.js, migration, switching, from NextAuth
priority: low
requires: migrations.md
related: migrations.md, guides/supabase-migration.md
---

# Better Auth Auth.js Migration Guide

Official guide, to open on the day: https://www.better-auth.com/docs/guides/next-auth-migration-guide (config, routes, session calls and a table-by-table comparison; it has no import script).

Before anything: work on a copy, back up, every session is cut, refuse any migration containing `DROP TABLE`. The rules, the traps and the check to run before switching are in `migrations.md`.

## Key Differences

| Auth.js (NextAuth) | Better Auth |
|--------------------|-------------|
| `auth.ts` config | `betterAuth()` config |
| `getServerSession()` / `auth()` | `auth.api.getSession({ headers })` |
| `useSession()` | `authClient.useSession()` |
| Tables `User`, `Account`, `Session`, `VerificationToken` | Tables `user`, `account`, `session`, `verification` |

## 1. Install Better Auth

```bash
bun remove next-auth @auth/prisma-adapter
bun add better-auth
```

## 2. Replace Configuration

```typescript
// Before (Auth.js)
export const { handlers, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET }),
    GitHub({ clientId: process.env.AUTH_GITHUB_ID, clientSecret: process.env.AUTH_GITHUB_SECRET })
  ],
})

// After (Better Auth)
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: {
    google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! },
    github: { clientId: process.env.GITHUB_CLIENT_ID!, clientSecret: process.env.GITHUB_CLIENT_SECRET! }
  }
})
```

## 3. Replace API Route

```typescript
// Before: app/api/auth/[...nextauth]/route.ts
// After: app/api/auth/[...all]/route.ts
import { auth } from "@/modules/auth/src/services/auth"
import { toNextJsHandler } from "better-auth/next-js"
export const { GET, POST } = toNextJsHandler(auth.handler)
```

## 4. Replace Session Access

```typescript
// Before (Server)
const session = await auth()

// After (Server)
const session = await auth.api.getSession({ headers: request.headers })
```

## 5. Replace Client Hooks

```typescript
// Before
import { useSession } from "next-auth/react"

// After
import { useSession } from "@/modules/auth/src/hooks/auth-client"
```

## 6. Database Schema: the old tables must not be touched

Auth.js and Better Auth both use `user`, `account` and `session`. Running `auth generate` on a Prisma schema that still holds the Auth.js models makes Prisma rename them; with Prisma 7.10 the migration contained `DROP TABLE "User", "Account", "Session"`. Move the old models out of the way first, keeping the real table names:

```prisma
model AuthJsUser {
  id            String    @id
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  @@map("User")
}
// Same for Account (@@map("Account")), Session, VerificationToken and Authenticator
```

Then generate and apply, and read the SQL before it runs (`grep -i "drop table" prisma/migrations/*/migration.sql` finds nothing):

```bash
bunx auth@latest generate --config ./modules/auth/src/services/auth.ts --output prisma/schema.prisma
bunx prisma migrate dev --create-only   # read the SQL, then apply
```

## 7. Copy the Data

Auth.js never stored a password, a second factor, a role or a ban: you did, in your own columns. The comparison in the official guide lists the column renames (`provider` becomes `providerId`, `providerAccountId` becomes `accountId`, `expires_at` in seconds becomes `accessTokenExpiresAt`, `emailVerified` date becomes a boolean). Whatever script you write or adapt, hold it to these points:

- **Credential accounts.** A password hash goes in an `account` row with `providerId: "credential"` and `accountId` set to the user id; without that row the password does not work. Keep bcrypt hashes only when you set `hash` and `verify` together (`migrations.md`); list the others.
- **Provider names.** Auth.js names such as `azure-ad`, `azure-ad-b2c` and `microsoft-entra-id` are not Better Auth provider ids: map them to `microsoft` after checking one account, and list any provider with no match instead of counting it as copied.
- **Case and duplicates.** Lower-case the addresses and import none of the colliding ones, list them.
- **Email accounts and passkeys.** `type: "email"` accounts need no row. `Authenticator` rows (passkeys) are not migrated: users register a passkey again.
- **Roles and bans** you stored: admin plugin, or they are lost.
- **One transaction per user**, so an interrupted run leaves no half-copied user.

Then run the checks of `migrations.md` on the copy before switching.
