---
name: frameworks-all
description: Overview of all 18+ supported frameworks
when-to-use: framework discovery, finding framework integration, framework list
keywords: frameworks, integration, supported, list, all frameworks
priority: medium
requires: installation.md
related: integrations/nextjs.md, integrations/other-frameworks.md
---

# Better Auth - All Framework Integrations

## When to Use

- Complete framework reference
- React Native/Expo setup
- Server framework integrations
- Choosing framework handler

## Why Framework Adapters

| Framework | Adapter |
|-----------|---------|
| Next.js | `toNextJsHandler` |
| Node/Express | `toNodeHandler` |
| Hono/Elysia | Native Web API |
| Expo | `@better-auth/expo` |

## Expo (React Native)

```bash
bun add @better-auth/expo
```

```typescript
// Server
import { betterAuth } from "better-auth"
import { expo } from "@better-auth/expo"
export const auth = betterAuth({
  plugins: [expo()],
  trustedOrigins: ["myapp://"]  // your app scheme
})

// Client
import { createAuthClient } from "better-auth/react"
import { expoClient } from "@better-auth/expo/client"
import * as SecureStore from "expo-secure-store"

const authClient = createAuthClient({
  baseURL: "https://yourapi.com",
  plugins: [expoClient({ scheme: "myapp", storagePrefix: "myapp", storage: SecureStore })]
})
```

## NestJS

NestJS uses the community integration `@thallesp/nestjs-better-auth` (`bun add @thallesp/nestjs-better-auth`), which mounts the handler and provides guards. Disable Nest's body parser (`NestFactory.create(AppModule, { bodyParser: false })`) so Better Auth can read the raw body, and note that the module registers a global guard that protects every route unless you mark it public (see the package docs):

```typescript
// app.module.ts
import { Module } from "@nestjs/common"
import { AuthModule } from "@thallesp/nestjs-better-auth"
import { auth } from "./auth"

@Module({
  imports: [AuthModule.forRoot({ auth })]
})
export class AppModule {}
```

## SolidStart

```typescript
// src/routes/api/auth/[...auth].ts
import { toSolidStartHandler } from "better-auth/solid-start"
import { auth } from "~/lib/auth"

export const { GET, POST } = toSolidStartHandler(auth)
```

## TanStack Start

```typescript
// src/routes/api/auth/$.ts
import { createFileRoute } from "@tanstack/react-router"
import { auth } from "@/lib/auth"

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => auth.handler(request),
      POST: async ({ request }: { request: Request }) => auth.handler(request)
    }
  }
})
```

## Convex

Convex runs Better Auth as a component through the `@convex-dev/better-auth` package (`createClient` from `@convex-dev/better-auth`, the `convex` plugin from `@convex-dev/better-auth/plugins`). There is no `auth.convex()` method; follow https://www.better-auth.com/docs/integrations/convex.

## Elysia

```typescript
import { Elysia } from "elysia"
import { auth } from "./auth"

const app = new Elysia().mount(auth.handler).listen(3000)
```

## Nitro

```typescript
// server/api/auth/[...all].ts (Nitro v3)
import { defineHandler } from "nitro"
import { auth } from "~/server/utils/auth"

export default defineHandler((event) => auth.handler(event.req))
```

## Lynx

```typescript
// lib/auth-client.ts — Lynx has a client entry point
import { createAuthClient } from "better-auth/lynx"

export const authClient = createAuthClient({ baseURL: "http://localhost:3000" })
```

## Waku

```typescript
// src/pages/_api/api/auth/[...route].ts
import { auth } from "../../../../auth"

export default function handler(request: Request): Promise<Response> {
  return auth.handler(request)
}
```

## Common Pattern
All frameworks mount `auth.handler` at `/api/auth/*`. Client uses `createAuthClient()`.
