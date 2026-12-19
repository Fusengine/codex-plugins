---
name: scim
description: SCIM 2.0 protocol for user provisioning and management
when-to-use: enterprise sso, user provisioning, identity management
keywords: SCIM, provisioning, enterprise, identity management, sso
priority: low
requires: server-config.md
related: plugins/sso.md
---

# Better Auth SCIM Plugin

## When to Use

- Enterprise IT admin requirements
- Automatic user provisioning/deprovisioning
- Okta, Azure AD, OneLogin integration
- SOC2/compliance directory sync

The SCIM plugin keeps no log of the requests it receives: log them yourself if you need an audit trail.

## Overview
SCIM 2.0 provisioning for enterprise identity providers (Okta, Entra ID, etc.). The plugin is an inbound SCIM service: a directory creates, updates, deactivates and deletes users and groups in your app. Provisioning does not create a sign-in method; configure authentication separately.

## Installation

Since 1.7 the plugin is decoupled from the organization plugin. Its configuration, schema and Group model were replaced, so follow the SCIM cutover in the 1.7 upgrade guide (full directory reprovision) when upgrading.

```bash
bun add @better-auth/scim
```

SCIM resource requests need a database adapter with native interactive transactions (for example `prismaAdapter(prisma, { provider: "postgresql", transaction: true })`). Cloudflare D1 has none, so SCIM cannot provision there.

```typescript
import { betterAuth } from "better-auth"
import { scim } from "@better-auth/scim"

const workforceToken = process.env.SCIM_WORKFORCE_TOKEN
if (!workforceToken) throw new Error("SCIM_WORKFORCE_TOKEN is required")

export const auth = betterAuth({
  baseURL: "https://app.example.com/api/auth",
  plugins: [
    scim({
      // `connections` is required (it may be empty when a verifier or the
      // managed catalog resolves connections)
      connections: [
        {
          id: "workforce-acme",                 // owns every resource provisioned with its credentials
          provisioningDomainId: "workspace-acme", // optional; defaults to the connection id
          credentials: [
            { type: "bearer", id: "workforce-primary", token: workforceToken }
          ]
        }
      ]
    })
  ]
})
```

The route handler must forward every method SCIM uses:

```typescript
// app/api/auth/[...all]/route.ts
import { auth } from "@/modules/auth/src/services/auth"
import { toNextJsHandler } from "better-auth/next-js"

export const { GET, POST, PUT, PATCH, DELETE } = toNextJsHandler(auth)
```

Then run `npx auth@latest generate` (or `migrate`) to create the tables.

## SCIM Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/scim/v2/Users` | GET | List users |
| `/scim/v2/Users` | POST | Create user |
| `/scim/v2/Users/:userId` | GET | Get user |
| `/scim/v2/Users/:userId` | PATCH / PUT | Update user |
| `/scim/v2/Users/:userId` | DELETE | Delete user |
| `/scim/v2/Groups` | GET | List groups |
| `/scim/v2/Groups` | POST | Create group |
| `/scim/v2/Groups/:groupId` | GET / PATCH / PUT / DELETE | Manage a group |
| `/scim/v2/ServiceProviderConfig`, `/Schemas`, `/ResourceTypes` | GET | Discovery |

## Credentials

A static credential (above) is a bearer token you generate in your secret manager and configure in both Better Auth and the directory. Each credential can carry `scopes` (`scim.users.read`, `scim.users.write`, `scim.groups.read`, `scim.groups.write`; all by default) and an `expiresAt` for staged rotation: keep the old and the new credential in the list until the directory switches.

For runtime tenant onboarding, set `managedConnections` (a catalog that stores token digests) or resolve the connection yourself in `authentication.verifyBearerToken`:

```typescript
scim({
  connections: [],
  managedConnections: {
    credentialHashSecret: process.env.SCIM_CREDENTIAL_HASH_SECRET!  // at least 32 characters
  }
})
```

```typescript
// Server-only call, behind your own admin authorization
const created = await auth.api.createSCIMManagedConnection({
  body: {
    scopes: ["scim.users.read", "scim.users.write"],
    expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    creationRequestId: crypto.randomUUID(),
    provisioningDomainId: "workspace-acme",
    actorId: session.user.id
  }
})
// The one-time token in the result is what you give to the IdP.
```

## IdP Configuration

| Setting | Value |
|---------|-------|
| Base URL | Your Better Auth base URL followed by `/scim/v2`, for example `https://yourapp.com/api/auth/scim/v2` |
| Authentication | Bearer token |
| Token | A static credential token, or the one-time token from a managed create or rotate call |

### Okta
1. Applications > Create SCIM Integration
2. Base URL as above
3. Authentication: Bearer Token

### Azure AD / Entra ID
1. Enterprise Applications > Provisioning
2. Tenant URL as above
3. Secret Token: the SCIM token

For Entra's classic group schema marker, set `compatibility: { microsoftEntra: { acceptLegacyGroupSchema: true } }`.

## Application Access

A SCIM user links to a Better Auth user but grants no application permission by itself. Two optional callbacks connect SCIM to your access model:

```typescript
scim({
  connections: [/* ... */],
  identity: {
    // Decide create vs link for an incoming SCIM user (never link on an unverified email)
    resolveUser: async ({ resource }) => ({ action: "create" }),
    // Reconcile enabled/disabled state inside the SCIM transaction
    reconcileUser: async ({ userId, active }, { database }) => {
      // update your own tables with `database`
    }
  },
  projection: {
    roles: {
      map: async ({ source }) => (source.displayName === "Admins" ? ["admin"] : undefined),
      exists: async ({ role }) => ["admin", "member"].includes(role)
    },
    reconcileUser: async (state, { database }) => {
      // apply the desired roles and active flag idempotently
    }
  }
})
```

There are no `createScimToken`, `requireOrganization`, `userSchema`, `onUserProvisioned` or `onUserDeprovisioned` options: lifecycle changes arrive through `identity.reconcileUser` and `projection.reconcileUser`.
