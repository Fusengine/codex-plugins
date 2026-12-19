---
name: typescript
description: Leverage type inference, custom fields, and plugin types for full TypeScript support
when-to-use: typescript projects, type-safe auth, extending user type, plugin typing, IDE autocomplete
keywords: type inference, session type, user type, custom fields, plugin types, generics, IDE support
priority: medium
requires: server-config.md, client.md
related: server-config.md
---

# Better Auth TypeScript

## When to Use

- Type-safe authentication in TypeScript projects
- Extend user model with custom fields
- Share types between server and client
- Plugin type inference

## Why Type Safety

| Feature | Benefit |
|---------|---------|
| Auto-inference | No manual type definitions |
| Custom fields | Extends User/Session types |
| Plugin types | Methods auto-typed |
| IDE support | Full autocomplete |

## Type Inference

```typescript
import { betterAuth } from "better-auth"

export const auth = betterAuth({
  // Full type checking and autocomplete
})

// Inferred types
type Session = typeof auth.$Infer.Session
type User = typeof auth.$Infer.Session.user
```

## Extending User Type

```typescript
export const auth = betterAuth({
  user: {
    additionalFields: {
      // input: false = the server sets it. Without it, any visitor can send the field
      // in the sign-up body and later change it with the update-user call.
      role: { type: "string", required: false, defaultValue: "user", input: false },
      organizationId: { type: "string", required: false, input: false }
    }
  }
})

// User type now includes role and organizationId
```

Give a field `input: false` unless it is harmless for the user to choose it (a display preference, a locale). Anything that grants access or ties the user to a tenant (`role`, `plan`, `organizationId`) is set by your own server code: a `databaseHooks.user.create.before` hook, or the organization plugin.

## Client Types

`createAuthClient` takes no server type parameter. Pass `inferAdditionalFields<typeof auth>()` so the client knows your custom user and session fields:

```typescript
import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"
import type { auth } from "./auth"

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()]
})

// Full type safety on client
const { data: session } = await authClient.getSession()
session?.user.role  // TypeScript knows about custom fields
```

## Plugin Types

The client gets a plugin's methods from the matching client plugin, not from the server config:

```typescript
import { betterAuth } from "better-auth"
import { twoFactor, organization } from "better-auth/plugins"
import { createAuthClient } from "better-auth/react"
import { twoFactorClient, organizationClient } from "better-auth/client/plugins"

export const auth = betterAuth({
  plugins: [twoFactor(), organization({ requireEmailVerificationOnInvitation: true })]
})

const authClient = createAuthClient({
  plugins: [twoFactorClient(), organizationClient()]
})
await authClient.twoFactor.enable({ password })  // Typed
await authClient.organization.create({ name: "My Org", slug: "my-org" })  // Typed
```

## API Route Types

```typescript
import { auth } from "./auth"

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })

  if (session) {
    console.log(session.user.email)
    console.log(session.user.role)  // Custom field
  }
}
```

## Type Exports

```typescript
import type { Session, User, Account, BetterAuthOptions } from "better-auth"
```
