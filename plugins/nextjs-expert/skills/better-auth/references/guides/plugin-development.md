---
name: plugin-development
description: Guide to building custom Better Auth plugins
when-to-use: custom plugins, plugin development, extending better-auth
keywords: plugin development, custom plugins, extending, plugin api
priority: low
requires: server-config.md, concepts/plugins.md
related: concepts/plugins.md
---

# Better Auth Plugin Development

## When to Use

- Building custom authentication features
- Packaging reusable auth logic
- Contributing to Better Auth ecosystem
- Integrating proprietary systems

## Why Build Plugins

| Inline code | Plugin |
|-------------|--------|
| App-coupled | Reusable |
| No structure | Standard API |
| Hard to maintain | Isolated |
| Not shareable | Publishable |

## Plugin Structure

```typescript
import type { BetterAuthPlugin } from "better-auth"
import { createAuthEndpoint, createAuthMiddleware, sessionMiddleware } from "better-auth/api"

export const myPlugin = () =>
  ({
    id: "my-plugin",
    endpoints: {
      myEndpoint: createAuthEndpoint(
        "/my-plugin/action",
        { method: "POST", use: [sessionMiddleware] },  // sessionMiddleware requires a signed-in user
        async (ctx) => {
          const { user } = ctx.context.session
          // Your logic
          return ctx.json({ success: true, userId: user.id })
        }
      )
    },
    schema: {
      myTable: {
        fields: {
          userId: {
            type: "string",
            required: true,
            references: { model: "user", field: "id" }
          },
          data: { type: "string", required: false }
        }
      }
    },
    hooks: {
      after: [
        {
          matcher: (ctx) => ctx.path === "/sign-in/email",
          handler: createAuthMiddleware(async (ctx) => {
            // Post sign-in logic
          })
        }
      ]
    }
  }) satisfies BetterAuthPlugin
```

Run `npx auth@latest generate` after adding a plugin with a `schema`, so the table exists.

## Client Plugin

The client infers endpoints from the server plugin through `$InferServerPlugin`. A path becomes an object, kebab-case becomes camelCase: `/my-plugin/action` is `authClient.myPlugin.action()`.

```typescript
import type { BetterAuthClientPlugin } from "better-auth/client"
import type { myPlugin } from "./my-plugin"

export const myPluginClient = () =>
  ({
    id: "my-plugin",
    $InferServerPlugin: {} as ReturnType<typeof myPlugin>
  }) satisfies BetterAuthClientPlugin
```

Extra client-side logic goes in `getActions`:

```typescript
export const myActionsClient = () =>
  ({
    id: "my-actions",
    getActions: ($fetch) => ({
      myAction: async (data: { input: string }) =>
        $fetch("/my-plugin/action", { method: "POST", body: data })
    })
  }) satisfies BetterAuthClientPlugin
```

## Usage

```typescript
// Server
import { betterAuth } from "better-auth"
import { myPlugin } from "./my-plugin"
export const auth = betterAuth({ plugins: [myPlugin()] })

// Client
import { createAuthClient } from "better-auth/react"
import { myPluginClient } from "./my-plugin-client"
export const authClient = createAuthClient({ plugins: [myPluginClient()] })

// Use
await authClient.myPlugin.action()
```

## Best Practices

1. **Prefix endpoints** with plugin name
2. **Use hooks** for cross-cutting concerns
3. **Define schema** for database tables
4. **Provide types** for TypeScript support
5. **Handle errors** gracefully

## Publishing

```json
{
  "name": "better-auth-my-plugin",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "peerDependencies": { "better-auth": "^1.7.0" }
}
```
