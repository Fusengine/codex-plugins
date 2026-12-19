---
name: proxy
description: proxy.ts for optimistic checks, redirects, rewrites and headers; not an authorization boundary
when-to-use: redirecting unauthenticated visitors early, URL rewriting, request/response headers
keywords: proxy.ts, optimistic check, redirect, matcher, Node.js runtime, authorization
priority: high
requires: app-router.md
related: security.md, middleware-migration.md, cookies-headers.md
---

# proxy.ts (Redirects, Headers, Optimistic Checks)

## When to Use

- Redirecting visitors early (for example to `/login` when no session cookie exists)
- Implementing redirects and URL rewriting
- Adding request/response headers

## Proxy Is Not an Authorization Boundary

Proxy is for optimistic checks, redirects and headers. A request can bypass it (a matcher that misses a path, a duplicate query parameter, a non-normalized path), and since the December 2026 security release Next.js treats Proxy bypasses as bugs, not vulnerabilities ([release notes](https://nextjs.org/blog/december-2026-security-release)). Enforce authorization close to the data, in Server Components, Server Actions, Route Handlers or a data access layer, so a request that skips Proxy still gets denied:

```typescript
// modules/auth/src/services/session.ts
import { auth } from './auth'

/** Session lookup with Better Auth: it checks the cookie against the database, so a made-up cookie gives `null`. */
export async function getSession(headers: Headers): Promise<{ userId: string } | null> {
  const session = await auth.api.getSession({ headers })
  return session ? { userId: session.user.id } : null
}
```

```typescript
// modules/auth/src/services/verify-session.ts
import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getSession } from './session'

/** Verified session, or redirect to /login. Call it in every protected page, Server Action and Route Handler. */
export const verifySession = cache(async () => {
  const session = await getSession(await headers())
  if (!session) redirect('/login')
  return session
})
```

If you still check pathnames in Proxy (for example with an i18n middleware), allow a list of public paths and deny everything else instead of matching the protected ones.

## Why proxy.ts

| Feature | Improvement |
|---------|-------------|
| Node.js Runtime | Full Node.js API access |
| Clearer API | Explicit network boundary |
| Better Perf | No Edge runtime limitations |
| Simpler | Direct function export |

> **Note**: `middleware.ts` is deprecated in Next.js 16. Use `proxy.ts`.

## File Location
```
# Project root (same level as app/)
proxy.ts
app/
└── ...
```

## Basic proxy.ts
```typescript
// proxy.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/old-page') {
    return NextResponse.redirect(new URL('/new-page', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*']
}
```

## Optimistic Session Redirect
Reads only the cookie (no database call) to send visitors without a session to the login page early. `session` is a placeholder cookie name; with Better Auth read it with `getSessionCookie(request)` from `better-auth/cookies` (its cookie is `better-auth.session_token`). It does not prove the session is real, so every protected page, Server Action and Route Handler still calls `verifySession()` above.
```typescript
// proxy.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/** Pathnames reachable without a session cookie; everything else redirects to /login. */
const PUBLIC_PATHS = new Set(['/', '/login', '/signup'])

export function proxy(request: NextRequest) {
  const token = request.cookies.get('session')?.value
  const { pathname } = request.nextUrl

  if (!token && !PUBLIC_PATHS.has(pathname)) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api/|_next/|.*\\..*).*)']
}
```

Do not redirect away from `/login` when a cookie is present: an expired or forged cookie would loop (`/dashboard` -> `verifySession()` sends to `/login` -> the proxy sends back to `/dashboard`). Redirect signed-in visitors in the login page, after a verified session:

```tsx
// app/login/page.tsx
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getSession } from '@/modules/auth/src/services/session'

export default async function LoginPage() {
  if (await getSession(await headers())) redirect('/dashboard')
  return <form action="/api/auth/sign-in/email" method="post" />
}
```

The matcher skips only the `api/` and `_next/` segments, so `/api-keys` and `/apidocs` still go through the proxy. A path that contains a dot (`/robots.txt`, but also `/export.csv`) skips the proxy too, which is one more reason to check the session on the server.

## Matcher Patterns
```typescript
export const config = {
  matcher: [
    '/about',                                              // Single path
    '/blog/:slug*',                                        // Dynamic
    '/((?!api|_next/static|_next/image|favicon.ico).*)' // Exclude static
  ]
}
```

## Setting Headers
```typescript
export function proxy(request: NextRequest) {
  const response = NextResponse.next()
  response.headers.set('x-custom-header', 'value')
  return response
}
```

## Migration from middleware.ts
```bash
bunx @next/codemod middleware-to-proxy .
```
- Rename `middleware.ts` → `proxy.ts`
- Rename function `middleware()` → `proxy()`

## Runtime
- **Default**: Node.js runtime
- Edge runtime **not supported** in proxy.ts
