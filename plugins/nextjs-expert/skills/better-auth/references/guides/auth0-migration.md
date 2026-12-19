---
name: auth0-migration
description: Migrate from Auth0 to Better Auth, with the traps of the official script
when-to-use: auth0 migration, switching from auth0, migration guide
keywords: Auth0, migration, switching, from Auth0, migration guide
priority: low
requires: migrations.md
related: migrations.md, guides/clerk-migration.md
---

# Better Auth Migration from Auth0

Official guide, to open on the day: https://www.better-auth.com/docs/guides/auth0-migration-guide (export, bcrypt hashes and TOTP secrets when Auth0 supplies them, roles, a best-effort migration of Organizations; invitations and connections are not migrated).

Before anything: work on a copy, back up, every session is cut, refuse any migration containing `DROP TABLE`. The rules, the shared traps and the check to run before switching are in `migrations.md`.

## 1. Export Auth0 Users

Bulk export (Dashboard: User Management, Users, Import/Export Users, or `POST /api/v2/jobs/users-exports`) produces NDJSON, one user per line, not a JSON array, and is not available on the Free plan (then page through `GET /api/v2/users`). Ask for `user_id`, `email`, `email_verified`, `name`, `picture`, `created_at`, `blocked`, `identities` and `multifactor` (the list of second-factor providers the user is enrolled in). Auth0 roles come from `GET /api/v2/users/{id}/roles`. Password hashes and TOTP secrets are not in the export: Auth0 support supplies them (hashes are also available on Enterprise plans). Without them every user resets the password.

## 2. Configure Better Auth

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { prisma } from "@/modules/cores/db/prisma"
import { admin, twoFactor } from "better-auth/plugins"
import bcrypt from "bcrypt"

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,  // migrated unverified addresses must not sign in
    maxPasswordLength: 72,           // bcrypt ignores everything after 72 bytes
    // Auth0 hashes are bcrypt: change hash and verify together
    password: {
      hash: (password) => bcrypt.hash(password, 10),
      verify: ({ hash, password }) => bcrypt.compare(password, hash)
    },
    sendResetPassword: async ({ user, url }) => { /* mail `url` to user.email */ }
  },
  emailVerification: { sendVerificationEmail: async ({ user, url }) => { /* mail `url` to user.email */ } },
  plugins: [admin(), twoFactor()],  // blocked users, roles and 2FA need them, or they are lost
  socialProviders: {
    google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! }
  }
})
```

## 3. Update API Routes and Client

```typescript
// Before (Auth0): app/api/auth/[auth0]/route.ts and
import { useUser } from "@auth0/nextjs-auth0/client"

// After (Better Auth): app/api/auth/[...all]/route.ts
import { toNextJsHandler } from "better-auth/next-js"
export const { GET, POST } = toNextJsHandler(auth)

import { authClient } from "@/lib/auth-client"
const { data: session } = authClient.useSession()
```

## 4. Copy the Data: Auth0 traps

Use the official script as the base and fix these before running it on the copy:

| Trap | What the script does | What to do |
|------|----------------------|------------|
| 2FA without an exported secret | `twoFactorEnabled` comes only from `mfa_factors`: a user with `multifactor` set and no secret has no second factor and keeps the imported password | Import no password for them; list them (reset by email, enroll again) |
| Provider names | `identity.provider.split("-")[0]`: `google-oauth2` becomes `google`, `windowslive` stays `windowslive` | Map to Better Auth ids (`microsoft`); list identities with no match |
| Password hash | A `password_hash` is kept only if it starts with `$2a$` or `$2b$`; a `custom_password_hash` of another algorithm is stored as a JSON string that a bcrypt `verify` cannot read | Import only bcrypt; reset by email for the rest, listed |
| `blocked` | Becomes a ban only with `admin()` | Enable the plugin first |
| Roles | `roles.join(",")` as one role string | Map to the roles you really define; unknown ones to the least privileged, listed |
| Organizations | Best effort, invitations not migrated | Check each member's role; add `requireEmailVerificationOnInvitation: true` |
| Backup codes | Generated and stored, never shown | Start with none; users generate new ones |

Then run the checks of `migrations.md` on the copy, update each social provider's callback to `/api/auth/callback/{provider}` with your own OAuth credentials, and tell users: sign in again, reset the password when no hash was exported, generate new backup codes.

```bash
# Remove: AUTH0_SECRET, AUTH0_BASE_URL, AUTH0_ISSUER_BASE_URL, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET
# Add:    BETTER_AUTH_SECRET, BETTER_AUTH_URL
```
