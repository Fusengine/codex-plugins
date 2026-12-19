---
name: session
description: Manage sessions with cookies, expiration, renewal, and multi-session support
when-to-use: session configuration, session duration, token refresh, cookie settings, session validation
keywords: session, cookie, expiration, updateAge, cookieCache, token refresh, http-only
priority: high
requires: basic-usage.md, server-config.md
related: security.md, concepts/sessions.md, concepts/cookies.md
---

# Session Management

## When to Use

- Check if user is authenticated
- Get current user data
- Manage multiple sessions (list, revoke)
- Configure session duration and refresh

## Why HTTP-only Cookies

| Security | Explanation |
|----------|-------------|
| **Token theft** | Token not readable by JavaScript (an injected script can still send requests as the user) |
| **CSRF** | SameSite=Lax withholds the cookie on cross-site POST requests; the origin check covers the rest |
| **Auto-send** | Browser automatically includes cookie |
| **Secure flag** | HTTPS only in production |

## Session Configuration

```typescript
// modules/auth/src/services/auth.ts
export const auth = betterAuth({
  session: {
    expiresIn: 60 * 60 * 24 * 7,  // 7 days
    updateAge: 60 * 60 * 24,       // Refresh after 24h
    freshAge: 60 * 10              // Fresh for 10 min
  }
})
```

### Cookie cache delays revocation

`cookieCache` is off by default. When you turn it on (`cookieCache: { enabled: true, maxAge: 60 * 5 }`), reads skip the database and a signed cookie answers instead. A session you revoke, a user you ban or a password you reset then still counts as signed in until the cookie expires: up to `maxAge`, 5 minutes here. For actions that must see a revocation at once, bypass it:

```typescript
const session = await auth.api.getSession({
  headers: await headers(),
  query: { disableCookieCache: true }
})
```

## Session Structure

```typescript
// modules/auth/src/interfaces/session.interface.ts
export interface Session {
  id: string
  userId: string
  token: string
  expiresAt: Date
  ipAddress?: string
  userAgent?: string
}
```

## Cookie Settings

Better Auth stores session token in HTTP-only cookie:
- `httpOnly: true` - Not accessible via JS
- `secure: true` - HTTPS only (production)
- `sameSite: "lax"` - CSRF protection

## Verify Session (Client)

```typescript
"use client"
import { authClient } from "@/modules/auth/src/hooks/auth-client"

const { data: session } = authClient.useSession()
// or without hook
const { data: session } = await authClient.getSession()
```

## Verify Session (Server)

```typescript
import { auth } from "@/modules/auth/src/services/auth"
import { headers } from "next/headers"

const session = await auth.api.getSession({ headers: await headers() })
```

## Manage Sessions

```typescript
// List all active sessions
const { data: sessions } = await authClient.listSessions()

// Revoke specific session
await authClient.revokeSession({ token: sessionToken })

// Revoke all other sessions (keep current)
await authClient.revokeOtherSessions()
```

## Session Options

| Option | Default | Description |
|--------|---------|-------------|
| `expiresIn` | 7 days | Total session lifetime |
| `updateAge` | 24h | Refresh token after this time |
| `freshAge` | 1 day | Session considered "fresh" (counted from creation) |
| `cookieCache` | disabled | Cache session in a signed cookie; revocation reaches readers only after `maxAge` |
