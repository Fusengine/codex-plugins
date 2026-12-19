---
name: migrations
description: Migrate from Auth.js, Clerk, Auth0, Supabase or WorkOS to Better Auth with the official guide, the traps that lose accounts, and a read-only check before switching
when-to-use: migrating auth, switching providers, data migration, checking a migration before switching over
keywords: migration, NextAuth, Auth.js, Clerk, Auth0, Supabase, WorkOS, password hash, bcrypt, backup, cut-over
priority: medium
related: concepts/database.md, adapters/prisma.md, guides/authjs-migration.md, guides/clerk-migration.md, guides/auth0-migration.md, guides/supabase-migration.md, guides/workos-migration.md
---

# Better Auth Migrations

Better Auth publishes one migration guide per provider, with a script. Open it on the day you migrate: it follows the plugin versions, this page does not. This skill gives what the official guides leave out: the traps that make a migration lose or open an account, and a check that writes nothing.

## Official guides

| From | Official guide (opened at migration time) | It covers |
|------|-------------------------------------------|-----------|
| Auth.js | https://www.better-auth.com/docs/guides/next-auth-migration-guide | Config, routes, session calls, table-by-table differences. No import script. |
| Clerk | https://www.better-auth.com/docs/guides/clerk-migration-guide | CSV and API export, bcrypt, social, phone, TOTP, ban. Script. Organizations not covered. |
| Auth0 | https://www.better-auth.com/docs/guides/auth0-migration-guide | Export, bcrypt hashes and TOTP secrets when Auth0 supplies them, roles, organizations (best effort). Script. |
| Supabase | https://www.better-auth.com/docs/guides/supabase-migration-guide | `auth.users` and `auth.identities`, phone, ban, anonymous users, SSO. Script. 2FA and RLS not covered. |
| WorkOS | https://www.better-auth.com/docs/guides/workos-migration-guide | Users only (no passwords, no identities, no organizations). Script. |

Each guide of this skill (`guides/*-migration.md`) adds the code replacements and the traps of that provider.

## Rules

1. **Work on a copy first.** Restore a production dump into a scratch database and run everything there.
2. **Back up before every write**: `pg_dump --format=custom --file=before-better-auth.dump "$DATABASE_URL"`, then `pg_restore --list` to check it reads.
3. **Every session is cut.** Nobody stays signed in: announce the date.
4. **Refuse any generated SQL that contains `DROP TABLE`** (`grep -i "drop table" migration.sql` must find nothing). Better Auth and Auth.js both use `user`, `account`, `session`; a generator that "fixes" the old tables erases them.

## Traps proved on 1.7.30

| Trap | What to do |
|------|------------|
| **Old and new tables share names** (Auth.js `User`, `Account`, `Session` against `user`, `account`, `session`). `auth generate` on an Auth.js schema renames them; with Prisma 7.10 the migration contained `DROP TABLE "User", "Account", "Session"`. | Rename the old Prisma models first (`model AuthJsUser { ... @@map("User") }`), generate, and refuse any migration with `DROP TABLE`. |
| **Addresses that differ only by case** (`Victim@x.com`, `victim@x.com`). Better Auth lowercases; if the unverified one is read first it keeps the address and its social login stays linked to it. | Find duplicates before any write, import none of them, list them. |
| **Unverified addresses** | Copy the real state, never `true`. Set `emailAndPassword.requireEmailVerification: true` and a `sendVerificationEmail`, or unverified users sign in. |
| **Second factor without a secret** (SMS, or an export that has no TOTP secret) | Do not import the password: the account would open with the password alone. List the user: reset by email, enroll again. |
| **Bans** | Need the admin plugin. Without it a banned user is copied as active. |
| **Roles** | Need the admin plugin or an `input: false` field. Unknown roles become the least privileged one, listed. Supabase also keeps roles in `raw_app_meta_data`; WorkOS has custom role slugs. |
| **Provider names change** (`linkedin_oidc` becomes `linkedin`, `x` becomes `twitter`, `azure-ad`, `azure-ad-b2c`, `microsoft-entra-id` become `microsoft`) | Map every name; an identity whose name has no Better Auth provider is listed, never counted as copied. |
| **Passkeys** (Auth.js `Authenticator`, Clerk, Auth0) | Not migrated: users register a passkey again. Say so. |
| **Password without a matching identity** | A password row needs a `credential` account. List users that had a password and got none. |
| **Users missing from one of the exports** (Clerk: in the API but not in the CSV, or the reverse) | Compare the two id lists first; import only users present in both, list the rest. |
| **Interrupted run** | Assume the scripts are not transactional. Write one user and its rows in one transaction, or restore the dump and start again. |
| **`hash` and `verify` together** | A bcrypt source needs both set: only `verify` makes new sign-ups scrypt, then refused at sign-in (401). Also `maxPasswordLength: 72`, and a `sendResetPassword`, or "Forgot password" fails with `RESET_PASSWORD_DISABLED`. |
| **Invitations** | Not migrated. And set `organization({ requireEmailVerificationOnInvitation: true })`, or an unverified sign-up with the invited address takes the invitation (admin role included). |

```typescript
import { betterAuth } from "better-auth"
import bcrypt from "bcrypt"

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    maxPasswordLength: 72,  // bcrypt ignores everything after 72 bytes
    password: {
      hash: (password) => bcrypt.hash(password, 10),
      verify: ({ hash, password }) => bcrypt.compare(password, hash)
    },
    sendResetPassword: async ({ user, url }) => { /* mail `url` to user.email */ }
  }
})
```

## Where the official script falls short (read on 2026-12-12)

| Script | Gap, from its own code |
|--------|------------------------|
| Clerk | `emailVerified` is `verified_email_addresses.length > 0` (a verified secondary address makes an unverified primary look verified). `twoFactorEnabled` is `Boolean(totp_secret)`, so an SMS-2FA user gets no second factor and keeps the imported password. `password_digest` is stored whatever `password_hasher` says. The provider is `provider.replace("oauth_", "")`, which gives `linkedin_oidc`. Backup codes are generated and never shown to anyone. |
| Auth0 | `twoFactorEnabled` comes only from `mfa_factors`, so a user with `multifactor` set but no exported secret keeps the password and no second factor. The provider is `identity.provider.split("-")[0]` (`windowslive` stays `windowslive`). |
| Supabase | A password is attached only under an identity whose provider is `email`. An identity is copied only if its provider is a key of your `socialProviders` (`linkedin_oidc` is dropped without a message). |
| WorkOS | Only the `user` row is created: no social account, no organization, no member. The email lookup is not lower-cased. |

## Check before switching (writes nothing)

Run the same questions on the source and on the copy of the target, then explain every difference. Each query runs inside `begin read only`: an accidental write is refused by the database.

```typescript
// scripts/check-migration.ts
import { Pool } from "pg"

/** Runs each query in a read-only transaction and returns the rows by name. */
export async function describe(connectionString: string, queries: Record<string, string>) {
  const pool = new Pool({ connectionString })
  const client = await pool.connect()
  try {
    await client.query("begin read only")
    const result: Record<string, unknown[]> = {}
    for (const [name, sql] of Object.entries(queries)) result[name] = (await client.query(sql)).rows
    await client.query("rollback")
    return result
  } finally {
    client.release()
    await pool.end()
  }
}

/** The target side, core tables only: they exist in every Better Auth schema. */
export const coreQueries: Record<string, string> = {
  users: `select count(*)::int as n from "user"`,
  "users by verified state": `select "emailVerified", count(*)::int as n from "user" group by 1`,
  "accounts with a password": `select count(*)::int as n from account where "providerId" = 'credential' and password is not null`,
  "identities by provider": `select "providerId", count(*)::int as n from account where "providerId" <> 'credential' group by 1 order by 1`,
  "emails differing only by case": `select lower(email) as email, count(*)::int as n from "user" group by 1 having count(*) > 1`,
  "users without any account": `select id, email from "user" u where not exists (select 1 from account a where a."userId" = u.id)`
}

/** Needs the admin plugin (`banned` and `role` columns). */
export const adminQueries: Record<string, string> = {
  banned: `select count(*)::int as n from "user" where banned`,
  roles: `select role, count(*)::int as n from "user" group by 1 order by 1`
}

/** Needs the two-factor plugin (`twoFactor` table, `twoFactorEnabled` column). */
export const twoFactorQueries: Record<string, string> = {
  "second factor rows": `select count(*)::int as n from "twoFactor"`,
  "2FA on, no secret row": `select id, email from "user" u where "twoFactorEnabled" and not exists (select 1 from "twoFactor" t where t."userId" = u.id)`,
  "2FA on and a password": `select u.email from "user" u join account a on a."userId" = u.id and a."providerId" = 'credential' where u."twoFactorEnabled" and a.password is not null`
}

// Example, with the admin and two-factor plugins on:
// console.log(await describe(process.env.TARGET_COPY_URL!, { ...coreQueries, ...adminQueries, ...twoFactorQueries }))
```

Use `coreQueries` alone when the plugin is not installed: the other queries fail on a schema without those columns and tables.

The source side, with the same questions, per provider:

| Source | Count these |
|--------|-------------|
| Auth.js | `"User"` rows, rows with a password column set, `"Account"` by `provider`, `"Authenticator"` rows (passkeys) |
| Clerk | CSV rows and API users (compare both id lists), `password_digest` by `password_hasher`, rows with `totp_secret`, API users with `two_factor_enabled`, `banned`, `external_accounts` by provider |
| Auth0 | export lines, lines with `password_hash`, with `multifactor`, with `blocked`, `identities` by provider |
| Supabase | `auth.users`, with `encrypted_password`, without `email`, `banned_until > now()`, `auth.identities` by provider, distinct `user_id` in `auth.mfa_factors` where `status = 'verified'` |
| WorkOS | users, memberships by `role.slug` |

A number that differs is fine when you can name the users behind it (a list of skipped accounts to write to). It is not fine when it only shrinks.

Then sign in on the copy with one real old account, create one new account and sign in with it (catches a `hash` and `verify` mismatch), open one 2FA user, one banned user and one admin, and only then switch the production data. Keep the old provider running for a week.
