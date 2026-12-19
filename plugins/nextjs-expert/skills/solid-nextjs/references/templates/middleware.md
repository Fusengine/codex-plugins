---
name: middleware-template
applies-to: "**/app/**/*.tsx, **/app/**/*.ts, **/pages/**/*.tsx, **/pages/**/*.ts"
description: Auth middleware and route wrapper templates
---

# Auth Middleware Wrapper

```typescript
// modules/cores/interfaces/route-handler.interface.ts
import type { NextRequest, NextResponse } from 'next/server'

/**
 * Route handler a middleware can wrap
 */
export type RouteHandler = (request: NextRequest) => Promise<NextResponse>
```

```typescript
// modules/cores/middleware/auth.ts
import { NextRequest, NextResponse } from 'next/server'
import type { RouteHandler } from '../interfaces/route-handler.interface'
import { verifyToken } from '../lib/jwt'

/**
 * Authentication middleware wrapper
 *
 * @param handler - Route handler to wrap
 * @returns Wrapped handler with auth check
 */
export function withAuth(handler: RouteHandler): RouteHandler {
  return async (request: NextRequest) => {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    try {
      const payload = await verifyToken(token)
      request.headers.set('x-user-id', payload.userId)
      return handler(request)
    } catch {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }
  }
}
```

# Next.js Proxy (formerly Middleware)

```typescript
// proxy.ts — Next.js 16 renamed middleware.ts → proxy.ts (middleware is deprecated)
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/** Pathnames reachable without a token; everything else redirects to /login. */
const PUBLIC_PATHS = new Set(['/', '/login', '/signup'])

export function proxy(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value
  const { pathname } = request.nextUrl

  // Optimistic redirect only, not an authorization boundary: verify the session where the data is read
  // Redirect to login if the path is not public and there is no token
  if (!token && !PUBLIC_PATHS.has(pathname)) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // No redirect away from /login here: an expired or forged token would loop with the page's own
  // check. Send signed-in users on from the login page, after a verified session.
  return NextResponse.next()
}

// Skips only the `api/` and `_next/` segments. A path that contains a dot (`/robots.txt`) skips the
// proxy too, which is one more reason to verify the session on the server.
export const config = {
  matcher: ['/((?!api/|_next/|.*\\..*).*)']
}
```

# Rate Limiting Middleware

```typescript
// modules/cores/middleware/rate-limit.ts
import { NextRequest, NextResponse } from 'next/server'

const rateLimitMap = new Map<string, { count: number; timestamp: number }>()

/**
 * Rate limiting middleware
 *
 * @param limit - Max requests per window
 * @param windowMs - Time window in ms
 */
export function withRateLimit(
  handler: (req: NextRequest) => Promise<NextResponse>,
  limit = 100,
  windowMs = 60000
) {
  return async (request: NextRequest) => {
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    const now = Date.now()
    const entry = rateLimitMap.get(ip)

    if (entry && now - entry.timestamp < windowMs) {
      if (entry.count >= limit) {
        return NextResponse.json(
          { error: 'Too many requests' },
          { status: 429 }
        )
      }
      entry.count++
    } else {
      rateLimitMap.set(ip, { count: 1, timestamp: now })
    }

    return handler(request)
  }
}
```
