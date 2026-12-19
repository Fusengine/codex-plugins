---
name: performance
description: Performance optimization guide for high-traffic applications
when-to-use: performance tuning, high-traffic, optimization, caching, redis
keywords: performance, optimization, caching, redis, secondary storage, edge
priority: medium
requires: server-config.md, session.md
related: rate-limiting.md
---

# Better Auth Performance Guide

## When to Use

- High-traffic applications
- Reducing database load
- Edge runtime deployment
- Production optimization

## Why Optimize

| Default | Optimized |
|---------|-----------|
| DB lookup each request | Cached sessions |
| Memory rate limiting | Redis distributed |
| Single instance | Multi-instance ready |
| Cold start | Pre-warmed |

## Session Caching

```typescript
export const auth = betterAuth({
  session: {
    cookieCache: { enabled: true, maxAge: 60 * 5 }  // 5 min cache
  }
})
```

Cost: for up to `maxAge` (5 minutes here) a revoked session, a banned user or a changed password still reads as signed in. Read with `query: { disableCookieCache: true }` for sensitive actions (see `session.md`).

## Secondary Storage (Redis)

```typescript
import { betterAuth, type SecondaryStorage } from "better-auth"
import { createClient } from "redis"

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()

// 1.7: get, getAndDelete, increment, set and delete are all required
const redisSecondaryStorage: SecondaryStorage = {
  get: (key) => redis.get(key),
  getAndDelete: (key) => redis.getDel(key),
  async increment(key, ttl) {
    const [value] = await redis.multi().incr(key).expire(key, ttl, "NX").execTyped()
    return Number(value)
  },
  async set(key, value, ttl) {
    if (ttl) await redis.set(key, value, { EX: ttl })
    else await redis.set(key, value)
  },
  async delete(key) {
    await redis.del(key)
  }
}

export const auth = betterAuth({
  // Sessions and rate limits go to Redis once a secondaryStorage is set
  secondaryStorage: redisSecondaryStorage,
  rateLimit: { storage: "secondary-storage" }
})
```

## Database Optimization

```typescript
// Connection pooling — Prisma 7: the driver adapter owns the pool (pg.Pool options)
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL!, max: 10 })
const prisma = new PrismaClient({ adapter })
```

```sql
-- Indexes (default table names are singular; "token" and "email" are already unique)
CREATE INDEX idx_session_user ON "session"("userId");
CREATE INDEX idx_account_user ON "account"("userId");
CREATE INDEX idx_verification_identifier ON "verification"("identifier");
```

## Edge Runtime

There is no runtime option: Better Auth runs on edge runtimes when its database adapter does (HTTP or edge-compatible drivers). Hand background work to the platform with `advanced.backgroundTasks`:

```typescript
import { waitUntil } from "@vercel/functions"  // or `waitUntil` from "cloudflare:workers"

export const auth = betterAuth({
  advanced: { backgroundTasks: { handler: waitUntil } }
})
```

## Lazy Loading Plugins

```typescript
import { betterAuth, type BetterAuthPlugin } from "better-auth"
import { twoFactor } from "better-auth/plugins"

const plugins: BetterAuthPlugin[] = []
if (process.env.ENABLE_2FA) plugins.push(twoFactor())
export const auth = betterAuth({ plugins })
```

## Monitoring

```typescript
import { betterAuth } from "better-auth"
import { createAuthMiddleware } from "better-auth/api"

export const auth = betterAuth({
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      metrics.track("auth_request", { path: ctx.path })
    })
  }
})
```
