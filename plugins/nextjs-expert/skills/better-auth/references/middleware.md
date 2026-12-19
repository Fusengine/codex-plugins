---
name: middleware
description: Optimistic session redirects with proxy.ts; the session and role are verified again on the server
when-to-use: redirect visitors without a session early; send signed-in users away from login/signup from the page, not the proxy
keywords: proxy.ts, middleware, optimistic redirect, dashboard redirect, session cookie
priority: high
requires: basic-usage.md, session.md
related: security.md, server-actions.md
---

# Optimistic Redirects with proxy.ts (Next.js 16)

Proxy is not an authorization boundary (https://nextjs.org/blog/december-2026-security-release): a request can bypass it. Verify the session and the role in Server Components, Server Actions, Route Handlers or a data access layer; the proxy only saves a round trip.

## When to Use

- Redirect visitors without a session cookie before rendering (dashboard, settings, admin)
- Not for sending signed-in users away from login/signup: do it in the login page after a verified session (below), because a forged or expired cookie would loop between `/dashboard` and `/login`
- Never as the only role check: roles are checked where the data is read

## Why proxy.ts (Not middleware.ts)

| Aspect | middleware.ts | proxy.ts (Next.js 16) |
|--------|---------------|----------------------|
| Status | Deprecated | Recommended |
| Location | Root or src/ | Same level as app/ |
| Performance | Runs after routing | Runs before routing |
| Use case | Business logic | Redirects, headers, optimistic checks |

> **Note**: `middleware.ts` is deprecated. Use `proxy.ts` at **same level as app/**.

## File Location

```
# With src/
src/proxy.ts    ← Same level as src/app/

# Without src/
proxy.ts        ← Project root, same level as app/
```

## Basic proxy.ts

```typescript
// proxy.ts
import { NextRequest, NextResponse } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

/** Pathnames reachable without a session cookie; everything else redirects to /login. */
const PUBLIC_PATHS = new Set(["/", "/login", "/signup"])

export function proxy(request: NextRequest) {
  const session = getSessionCookie(request)
  const { pathname } = request.nextUrl

  if (!session && !PUBLIC_PATHS.has(pathname)) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api/|_next/|.*\\..*).*)"]
}
```

`getSessionCookie` only checks that a cookie with the right name exists. It does not check that the session is real, unexpired or unrevoked: anyone can send a made-up cookie and pass this proxy. Treat it as a redirect for a better user experience, never as protection. The page or route itself must check the session on the server:

```typescript
// app/dashboard/page.tsx
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/modules/auth/src/services/auth"

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")
  return <h1>Welcome {session.user.name}</h1>
}
```

The login page is where a signed-in visitor is sent on to the dashboard, after the same verified check:

```typescript
// app/login/page.tsx
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/modules/auth/src/services/auth"

export default async function LoginPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session) redirect("/dashboard")
  return <form action="/api/auth/sign-in/email" method="post" />
}
```

Do the same in every protected Server Action and route handler. The list is of public paths, so a new page is protected by default. The matcher skips only the `api/` and `_next/` segments (`/api-keys` still goes through the proxy). A path that contains a dot (`/robots.txt`, `/export.csv`) skips the proxy, which is one more reason for the server check.

## With Cookie Cache

`getCookieCache` reads the signed session copy from the cookie without a database call, so it is only as fresh as the cache (`maxAge`): a revoked session still passes until it expires. Use it for redirects only; the page check above stays.

`getCookieCache` returns `null` when `session.cookieCache` is not enabled in the auth config, or once the cache is older than `maxAge`, even though the session is valid. Used alone, a signed-in user is then sent to `/login` (tested: with the login page redirecting signed-in users to `/dashboard`, that is a loop). Fall back to `getSessionCookie` so a missing or expired cache lets the request through to the server check.

```typescript
import { NextRequest, NextResponse } from "next/server"
import { getCookieCache, getSessionCookie } from "better-auth/cookies"

const PUBLIC_PATHS = new Set(["/", "/login", "/signup"])

export async function proxy(request: NextRequest) {
  const session = (await getCookieCache(request)) ?? getSessionCookie(request)
  if (!session && !PUBLIC_PATHS.has(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/login", request.url))
  }
  return NextResponse.next()
}

// same matcher as above
export const config = {
  matcher: ["/((?!api/|_next/|.*\\..*).*)"]
}
```

## Migration from Middleware

```bash
bunx @next/codemod middleware-to-proxy .
```

## Sources

- [Next.js proxy.ts](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)
- [Next.js 16 Proxy Guide](https://nextjs.org/docs/app/getting-started/proxy)
