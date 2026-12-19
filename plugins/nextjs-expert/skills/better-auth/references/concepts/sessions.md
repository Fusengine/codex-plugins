---
name: sessions
description: Understand session management, lifecycle, validation, storage options, and configuration
when-to-use: understanding sessions, session configuration, session storage, session validation
keywords: sessions, session lifecycle, token storage, database, redis, validation, configuration
priority: medium
requires: basic-usage.md, server-config.md
related: session.md, concepts/cookies.md, concepts/database.md, rate-limiting.md
---

# Better Auth Sessions Concept

## When to Use

- Understanding session management
- Configuring session duration
- Implementing session caching
- Troubleshooting auth issues

## How Sessions Work

```typescript
// Session stored in database + cookie
interface Session {
  id: string
  userId: string
  token: string           // Stored in cookie
  expiresAt: Date
  ipAddress?: string
  userAgent?: string
  createdAt: Date
  updatedAt: Date
}
```

## Session Lifecycle

```
1. User signs in → Session created → Token in cookie
2. Request arrives → Cookie extracted → Session validated
3. Session expired → User logged out → Cookie cleared
4. User signs out → Session deleted → Cookie cleared
```

## Session Storage

```typescript
// Database (default)
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" })
})
```

With a `secondaryStorage` (Redis), sessions are stored there instead of the database; there is no `session.storage` option. Keep a copy in the database with `session.storeSessionInDatabase: true`. In 1.7 the `SecondaryStorage` interface needs `get`, `getAndDelete`, `increment`, `set` and `delete` (`compareAndSet` is optional):

```typescript
// modules/auth/src/services/redis-storage.ts
import { type SecondaryStorage } from "better-auth"
import { createClient } from "redis"

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()

export const redisSecondaryStorage: SecondaryStorage = {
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

// auth.ts
export const auth = betterAuth({
  secondaryStorage: redisSecondaryStorage,
  session: { storeSessionInDatabase: false }  // default; true keeps a database copy
})
```

## Session Validation

```typescript
// Server-side
const session = await auth.api.getSession({ headers: request.headers })
if (!session) return redirect("/login")

// Client-side
const { data: session } = await authClient.getSession()
```

## Session Configuration

```typescript
export const auth = betterAuth({
  session: {
    expiresIn: 60 * 60 * 24 * 7,    // 7 days
    updateAge: 60 * 60 * 24         // Refresh daily
  }
})
```

## Cookie Cache (a trade-off)

`session.cookieCache` stores a signed copy of the session in a cookie, so reads skip the database. The price: while the copy is valid (`maxAge`, 5 minutes in this example), a session you revoked, a user you banned or a password you changed still answers as signed in. Turn it on only where that delay is acceptable, and bypass it on sensitive reads:

```typescript
export const auth = betterAuth({
  session: { cookieCache: { enabled: true, maxAge: 60 * 5 } }  // revoked sessions keep working for up to 5 minutes
})

// Sensitive page or action: read the database, not the cookie
import { headers } from "next/headers"

const session = await auth.api.getSession({ headers: await headers(), query: { disableCookieCache: true } })
```
