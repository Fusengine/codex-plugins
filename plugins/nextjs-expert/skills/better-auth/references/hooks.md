---
name: hooks
description: Implement before/after hooks for custom logic, audit logging, and event handling
when-to-use: custom validation, audit logging, welcome emails, tracking events, custom rate limiting
keywords: hooks, before, after, databaseHooks, middleware, custom logic, events
priority: medium
requires: server-config.md
related: server-config.md, email.md
---

# Better Auth Hooks

## When to Use

- Custom validation before auth actions
- Audit logging for compliance
- Send emails on user creation
- Track login events
- Custom rate limiting logic

## Why Hooks

| Hook Type | Use Case |
|-----------|----------|
| `hooks.before` | Validate, rate limit, reject a request |
| `hooks.after` | Log, notify, read the result of an endpoint |
| `databaseHooks.user.create` | Welcome email, setup defaults |
| `databaseHooks.session.create` | Track logins |

## Server Hooks

`hooks.before` and `hooks.after` each take one `createAuthMiddleware` call; branch on `ctx.path` to handle several endpoints.

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { createAuthMiddleware } from "better-auth/api"

export const auth = betterAuth({
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-in/email") {
        console.log("Sign-in attempt:", ctx.body?.email)
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path.startsWith("/sign")) {
        // Set when the request created a session
        const newSession = ctx.context.newSession
        await logAuthEvent(ctx.path, newSession?.user.id)
      }
    })
  }
})
```

## Common Use Cases

```typescript
import { createAuthMiddleware, APIError } from "better-auth/api"

// Rate limit custom logic: reject the request by throwing
const before = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== "/sign-up/email") return
  const ip = ctx.headers?.get("x-forwarded-for") ?? "unknown"
  if (await isRateLimited(ip)) {
    throw new APIError("TOO_MANY_REQUESTS", { message: "Too many attempts" })
  }
})

// Audit logging
const after = createAuthMiddleware(async (ctx) => {
  await auditLog({ path: ctx.path, userId: ctx.context.newSession?.user.id })
})

// Redirect
const redirecting = createAuthMiddleware(async (ctx) => {
  throw ctx.redirect("/sign-up/name")
})
```

Use `ctx.context.runInBackground(promise)` for fire-and-forget work after the response (configure `advanced.backgroundTasks`), and `ctx.context.returned` in an `after` hook to read the endpoint result (a response or an `APIError`).

## Database Hooks

Run code when a record is created, updated or deleted, whatever triggered it:

```typescript
export const auth = betterAuth({
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await sendWelcomeEmail(user.email)
        }
      }
    },
    session: {
      create: {
        after: async (session) => {
          await trackLogin(session.userId)
        }
      }
    }
  }
})
```

A `before` database hook can return `false` to cancel the operation, or `{ data: { ... } }` to change the stored values.

## Hook Types

| Type | Timing | Can Modify |
|------|--------|------------|
| `hooks.before` | Pre-request | Reject (throw) or redirect |
| `hooks.after` | Post-request | Read the result, trigger side effects |
| `databaseHooks.*.create.before` | Before insert | Cancel (`false`) or change data |
| `databaseHooks.*.create.after` | After insert | N/A |
