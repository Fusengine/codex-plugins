---
name: supabase-migration
description: Migrate from Supabase Auth to Better Auth, with the traps of the official script and the Row Level Security lock
when-to-use: supabase migration, switching from supabase, migration guide
keywords: Supabase, migration, switching, from Supabase, migration guide, RLS
priority: low
requires: migrations.md
related: migrations.md, guides/authjs-migration.md
---

# Better Auth Supabase Auth Migration Guide

Official guide, to open on the day: https://www.better-auth.com/docs/guides/supabase-migration-guide (`auth.users` and `auth.identities`, phone, ban, anonymous users, SSO; it does not cover 2FA or Row Level Security and asks for a database backup first).

Before anything: work on a copy, back up, every session is cut, refuse any migration containing `DROP TABLE`. The rules, the shared traps and the check to run before switching are in `migrations.md`.

## Key Differences

| Supabase Auth | Better Auth |
|---------------|-------------|
| `supabase.auth.signInWithPassword()` | `authClient.signIn.email()` |
| `supabase.auth.getUser()` | `auth.api.getSession()` |
| Policies on `auth.uid()` | Checks in your server code; RLS stays on as a lock on the public API (section 3) |

## 1. Configure Better Auth (database only stays on Supabase)

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { prisma } from "@/modules/cores/db/prisma"
import { admin, twoFactor } from "better-auth/plugins"
import bcrypt from "bcrypt"

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),  // direct connection, role postgres
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,  // migrated unverified addresses must not sign in
    maxPasswordLength: 72,           // bcrypt ignores everything after 72 bytes
    // Supabase hashes are bcrypt: change hash and verify together
    password: {
      hash: (password) => bcrypt.hash(password, 10),
      verify: ({ hash, password }) => bcrypt.compare(password, hash)
    },
    sendResetPassword: async ({ user, url }) => { /* mail `url` to user.email */ }
  },
  emailVerification: { sendVerificationEmail: async ({ user, url }) => { /* mail `url` to user.email */ } },
  plugins: [admin(), twoFactor()],  // bans, super admins and 2FA need them, or they are lost
  socialProviders: {
    google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! }
  }
})
```

```typescript
// Before (Supabase)
const { data, error } = await supabase.auth.signInWithPassword({ email, password })
const { data: { user } } = await supabase.auth.getUser()

// After (Better Auth)
await authClient.signIn.email({ email, password })
const { data: session } = await authClient.getSession()
const user = session?.user
```

## 2. Copy the Data: Supabase traps

Use the official script as the base and fix these before running it on the copy:

| Trap | What the script does | What to do |
|------|----------------------|------------|
| 2FA | Not covered: `auth.mfa_factors` is ignored, the password is imported | Import no password for users with a verified factor; list them (reset by email, enroll again) |
| Password without an `email` identity | The password is attached only under an identity whose provider is `email` | Find users with `encrypted_password` and no `email` identity; list them |
| Provider names | An identity is copied only if its provider is a key of your `socialProviders` | `linkedin_oidc` is dropped without a message: map names, list the rest |
| Roles | `role` is `admin` for `is_super_admin`, otherwise `auth.users.role` (or `user` when empty), and `auth.users.role` holds the Postgres role (usually `authenticated`), which becomes the Better Auth role; `raw_app_meta_data` is copied as metadata only | Map roles yourself (`authenticated` becomes `user`); app roles kept in `raw_app_meta_data` need your own mapping |
| `banned_until` | Needs `admin()`; without it the banned user is skipped, not listed | Enable the plugin; a date in the past is not a ban |
| Phone-only and anonymous users | With the phone plugin they are copied with an address `{phone}@temp.better-auth.com`, a domain you do not own; without it they are skipped and only counted, not listed | Set `tempEmailDomain` to a domain you control (or keep them out and list them yourself) |
| SSO identities | Separate section of the official guide | Re-register providers, with domain verification (`plugins/sso.md`) |

Run the checks of `migrations.md` on the copy, then tell users: sign in again; users with MFA, and everyone listed without a password, use "Forgot password" first. Change the OAuth callback URLs to `https://your-domain.com/api/auth/callback/{provider}`.

## 3. Keep Row Level Security On (before copying any data)

Do not replace RLS with a proxy: the Supabase Data API (what `supabase-js` and the public key reach) is separate from your Next.js app. Tables in `public` are reachable through it by default, so **a table without RLS, with the default grants to `anon` and `authenticated`, can be read and erased by anyone holding the public key**, including the Better Auth tables (password hashes in `account.password`, session tokens, OAuth tokens). Run this as soon as the Better Auth tables exist, with every table the plugins create, and make tables created later private too:

```sql
-- The core tables
alter table "user" enable row level security;
alter table "session" enable row level security;
alter table "account" enable row level security;
alter table "verification" enable row level security;
revoke all on "user", "session", "account", "verification" from anon, authenticated;

-- Tables created from now on by the postgres role (a plugin, a migration) get no grants for the public roles
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
```

For every plugin table that exists already (`"twoFactor"`, `"organization"`, `"member"`, `"invitation"`, `"ssoProvider"`, ...) run these two commands with its name, here for `"twoFactor"`:

```sql
alter table "twoFactor" enable row level security;
revoke all on "twoFactor" from anon, authenticated;
```

For every table you create later, run `alter table "name" enable row level security`. With RLS on and no policy, the Data API returns nothing for these tables. Better Auth keeps working because it connects with the `postgres` role over the direct connection, never with the public key. Sources: supabase.com/docs/guides/database/postgres/row-level-security and supabase.com/docs/guides/api/securing-your-api.

Your own tables: policies on `auth.uid()` stop matching once users sign in with Better Auth, because the Supabase JWT no longer exists. Read those tables from server code only, check the session with `auth.api.getSession` and the owner of each row in the query, and keep RLS on with no grants for `anon` and `authenticated`.
