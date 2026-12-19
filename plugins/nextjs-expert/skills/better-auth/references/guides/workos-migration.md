---
name: workos-migration
description: Migrate from WorkOS to Better Auth, with the traps of the official script and the SSO and SCIM replacements
when-to-use: workos migration, switching from workos, migration guide
keywords: WorkOS, migration, switching, from WorkOS, migration guide
priority: low
requires: migrations.md
related: migrations.md, plugins/sso.md, plugins/scim.md
---

# Better Auth WorkOS Migration Guide

Official guide, to open on the day: https://www.better-auth.com/docs/guides/workos-migration-guide (feature mapping table, then a script that copies the users only: no passwords, no social identities, no organizations).

Before anything: work on a copy, back up, every session is cut, refuse any migration containing `DROP TABLE`. The rules, the shared traps and the check to run before switching are in `migrations.md`.

## 1. Install Better Auth

```bash
bun remove @workos-inc/node
bun add better-auth
```

Keep `@workos-inc/node` as a dev dependency only while the export script runs.

## 2. Replace SSO Configuration

```typescript
// Before (WorkOS)
const workos = new WorkOS(process.env.WORKOS_API_KEY)
const url = workos.sso.getAuthorizationUrl({
  clientId: process.env.WORKOS_CLIENT_ID!,
  organization: "org_123",
  redirectUri: "https://app.com/callback"
})

// After (Better Auth): the plugin lives in @better-auth/sso (bun add @better-auth/sso)
import { sso } from "@better-auth/sso"

const ssoAdmins = (process.env.SSO_ADMIN_EMAILS ?? "").split(",")

export const auth = betterAuth({
  trustedOrigins: ["https://company.okta.com"],  // OIDC discovery fetches this origin
  plugins: [
    sso({
      // A provider signs nobody in until its domain is proven with a DNS TXT record
      domainVerification: { enabled: true },
      // Only your admins register providers; any other user gets 403
      providersLimit: (user) => (user.emailVerified && ssoAdmins.includes(user.email) ? 10 : 0)
    })
  ]
})

// Register each WorkOS connection as a provider (the session of an admin in SSO_ADMIN_EMAILS,
// or auth.api.registerSSOProvider on the server). Then publish the DNS TXT record (plugins/sso.md).
await authClient.sso.register({
  providerId: "okta",
  issuer: "https://company.okta.com",
  domain: "company.com",
  oidcConfig: {
    clientId: process.env.OKTA_CLIENT_ID!,
    clientSecret: process.env.OKTA_CLIENT_SECRET!
  }
})
```

Update the IdP callback URLs: from `https://api.workos.com/sso/callback` to `https://your-domain.com/api/auth/sso/callback/{providerId}` (OIDC) or `https://your-domain.com/api/auth/sso/saml2/sp/acs/{providerId}` (SAML).

## 3. Replace Directory Sync (SCIM)

```typescript
// After: Better Auth SCIM (bun add @better-auth/scim)
import { scim } from "@better-auth/scim"

export const auth = betterAuth({
  plugins: [
    scim({
      connections: [{
        id: "acme-directory",
        credentials: [{ type: "bearer", id: "acme-primary", token: process.env.SCIM_ACME_TOKEN! }]
      }]
    })
  ]
})
```

The endpoints (`/scim/v2/Users`, `/scim/v2/Groups`) are fixed; the directory authenticates with the bearer token. See `plugins/scim.md`.

## 4. Copy the Data: WorkOS traps

The official script creates the `user` row and nothing else. WorkOS exports no password hash, so every user resets the password; set `emailAndPassword.sendResetPassword` or "Forgot password" fails with `RESET_PASSWORD_DISABLED`, and send the reset mail at cut-over.

| Trap | What to do |
|------|------------|
| Social identities not copied (`workos.userManagement.getUserIdentities`: `GoogleOAuth`, `GitHubOAuth`, `MicrosoftOAuth`, `AppleOAuth`) | Write `account` rows with `providerId` `google`, `github`, `microsoft`, `apple` and `accountId` = the identity `idpId`; list any other provider |
| Organizations and memberships not copied | `organization` plugin: one `organization` and one `member` per membership. Keep `owner`, `admin`, `member`; a custom role slug becomes `member` and is listed, an admin must not silently lose rights |
| New user id: the script lets Better Auth create a new `id` and keeps the WorkOS one in `metadata.workosId`, so your application's own rows keyed by the WorkOS id lose their user | Keep the WorkOS id as `user.id` (`forceAllowId`), or at least add the `metadata` field the official guide asks for before the import: `user: { additionalFields: { metadata: { type: "json", required: false, defaultValue: null, input: false } } }` |
| Email lookup not lower-cased | Lower-case before the duplicate check; import none of the colliding addresses |
| `emailVerified` | Copy WorkOS's real value, never `true` |
| 2FA | No export of factors: users enroll again; say so |
| Invitations | Not migrated; set `organization({ requireEmailVerificationOnInvitation: true })` |
| Interrupted or repeated run | If you add organizations and members yourself, a second run hits the unique constraint on `member` for a user already copied: one transaction per user, or restore the dump and start again |

Then run the checks of `migrations.md` on the copy and remove `WORKOS_API_KEY` and `WORKOS_CLIENT_ID` from the environment.
