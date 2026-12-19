---
name: plugins
description: Understand plugin architecture, how plugins work, isolation, and plugin system design
when-to-use: understanding plugin system, building custom plugins, evaluating plugins, plugin architecture
keywords: plugins, architecture, plugin system, isolation, endpoints, middleware, schema, design
priority: medium
requires: server-config.md
related: plugins/overview.md, guides/plugin-development.md
---

# Better Auth Plugins Concept

## When to Use

- Understanding plugin system
- Evaluating plugin options
- Building custom plugins
- Troubleshooting plugin issues

## Why Plugins

| Monolithic | Plugin-based |
|------------|--------------|
| All-or-nothing | Pick what you need |
| Large bundle | Tree-shakable |
| Fixed features | Extensible |
| Core-coupled | Isolated logic |

## Plugin Architecture

```typescript
// Main fields of BetterAuthPlugin (from @better-auth/core)
interface BetterAuthPlugin {
  id: string
  version?: string
  init?: (ctx: AuthContext) => void | { context?: object; options?: object } | Promise<void | object>
  endpoints?: Record<string, Endpoint>
  middlewares?: { path: string; middleware: Middleware }[]
  onRequest?: (request: Request, ctx: AuthContext) => Promise<unknown>
  onResponse?: (response: Response, ctx: AuthContext) => Promise<unknown>
  hooks?: { before?: { matcher; handler }[]; after?: { matcher; handler }[] }
  schema?: Record<string, ModelDefinition>
  rateLimit?: { pathMatcher: (path: string) => boolean; window: number; max: number }[]
}
```

## How Plugins Work

```
1. Plugin registered → Schema merged → Endpoints added
2. Request arrives → Middlewares run → Endpoint executed
3. Hooks fire → Before/After each operation
4. Response returned → Client receives data
```

## Using Plugins

```typescript
import { betterAuth } from "better-auth"
import { twoFactor, organization } from "better-auth/plugins"

export const auth = betterAuth({
  plugins: [
    twoFactor({ issuer: "MyApp" }),
    organization({ allowUserToCreateOrganization: true, requireEmailVerificationOnInvitation: true })
  ]
})
```

## Client Plugins

```typescript
import { createAuthClient } from "better-auth/react"
import { twoFactorClient, organizationClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [twoFactorClient(), organizationClient()]
})

// Now available
await authClient.twoFactor.enable({ password })
await authClient.organization.create({ name: "My Org", slug: "my-org" })
```

## Plugin Isolation

- Each plugin has isolated schema
- Endpoints namespaced by plugin ID
- Hooks scoped to plugin operations
- Rate limits per-plugin configurable
