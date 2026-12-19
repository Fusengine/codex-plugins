---
name: clerk-migration
description: Migrate from Clerk to Better Auth, with the traps of the official script
when-to-use: clerk migration, switching from clerk, migration guide
keywords: Clerk, migration, switching, from Clerk, migration guide
priority: low
requires: migrations.md
related: migrations.md, guides/authjs-migration.md
---

# Better Auth Clerk Migration Guide

Official guide, to open on the day: https://www.better-auth.com/docs/guides/clerk-migration-guide (CSV export plus Backend API, bcrypt, social accounts, phone, TOTP, ban; its script does not cover Organizations). Clerk side: the dashboard export is the only one that carries password digests and TOTP secrets (https://clerk.com/docs/guides/development/migrating/export-from-clerk).

Before anything: work on a copy, back up, every session is cut, refuse any migration containing `DROP TABLE`. The rules, the shared traps and the check to run before switching are in `migrations.md`.

## 1. Replace Auth Configuration

```bash
bun remove @clerk/nextjs
bun add better-auth bcrypt
bun add -D @types/bcrypt
```

```typescript
// Before (Clerk): middleware.ts with clerkMiddleware()

// After (Better Auth): modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { admin, twoFactor } from "better-auth/plugins"
import bcrypt from "bcrypt"

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,  // migrated unverified addresses must not sign in
    maxPasswordLength: 72,           // bcrypt ignores everything after 72 bytes
    // Clerk digests are bcrypt: change hash and verify together
    password: {
      hash: (password) => bcrypt.hash(password, 10),
      verify: ({ hash, password }) => bcrypt.compare(password, hash)
    },
    sendResetPassword: async ({ user, url }) => { /* mail `url` to user.email */ }
  },
  emailVerification: { sendVerificationEmail: async ({ user, url }) => { /* mail `url` to user.email */ } },
  plugins: [admin(), twoFactor()],  // bans, roles and 2FA need them, or they are lost
  socialProviders: {
    google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! },
    github: { clientId: process.env.GITHUB_CLIENT_ID!, clientSecret: process.env.GITHUB_CLIENT_SECRET! }
  }
})
```

## 2. Replace Hooks and Components

```typescript
// Before (Clerk)
import { useUser, useAuth } from "@clerk/nextjs"
const { user } = useUser()
const { signOut } = useAuth()

// After (Better Auth)
import { useSession, signOut } from "@/modules/auth/src/hooks/auth-client"
const { data: session } = useSession()
const user = session?.user

// <SignIn /> <SignUp /> <UserButton /> become your own components:
await authClient.signIn.email({ email: "jane@example.com", password: "password123" })
await authClient.signUp.email({ email: "jane@example.com", password: "password123", name: "Jane" })
await authClient.signOut()
```

## 3. Copy the Data: Clerk traps

Use the official script as the base and fix these before running it on the copy:

| Trap | What the script does | What to do |
|------|----------------------|------------|
| Verified state | `emailVerified` is `verified_email_addresses.length > 0` | Compare the primary address with the verified list |
| 2FA without a TOTP secret (SMS) | `twoFactorEnabled` is `Boolean(totp_secret)`: no second factor, password imported | Import no password for any user with `two_factor_enabled` and no secret; list them |
| Password hasher | `password_digest` stored whatever `password_hasher` is | Import only `bcrypt`; list the others (reset by email) |
| Provider names | `provider.replace("oauth_", "")` gives names like `linkedin_oidc`, which is not a Better Auth provider id (check each name your export holds, X included) | Map to Better Auth ids (`linkedin`, `twitter`); list the rest |
| Users in the API but not the CSV (or the reverse) | Looked up by id, a miss is silent | Compare both id lists first, list the difference |
| Backup codes | Generated and stored, never shown to anyone | Start with none; users generate new ones |
| Bans, roles | Need `admin()`. The script copies the lock duration `lockout_expires_in_seconds` into `banExpires`, so a user both banned and locked is unbanned when the lock ends | Enable the plugin; clear `banExpires` for every banned user (a ban has no end date here), and do not copy lockouts. Roles you kept in `public_metadata` need your own mapping |
| Unverified external accounts | Clerk's API also returns them (not verified here) | Check each account's status before copying it |
| Organizations, invitations | Not covered | Recreate with the organization plugin (with `requireEmailVerificationOnInvitation: true`) |

Social sign-in keeps working only if the provider returns the same account id as Clerk stored, with your own OAuth credentials (not Clerk's development ones) and the new callback `/api/auth/callback/{provider}`: check one account per provider.

## 4. Switch

Run the checks of `migrations.md` on the copy, then the real run, then tell users: sign in again, 2FA users generate new backup codes, users listed without a password reset it.

```env
# Remove CLERK_* variables
BETTER_AUTH_SECRET=your-secret
BETTER_AUTH_URL=https://your-domain.com
```
