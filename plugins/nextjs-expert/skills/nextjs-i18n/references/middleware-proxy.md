---
name: middleware-proxy
description: proxy.ts for Next.js 16, locale detection, routing before the app, auth combination
when-to-use: Accept-Language detection, locale redirects, auth + i18n, multiple domains
keywords: proxy.ts, createMiddleware, matcher, localeDetection, domain-based routing
priority: high
requires: routing-setup.md
related: routing-config.md, diy-locale-detection.md, pages-router.md
---

# next-intl Middleware/Proxy (SOLID)

## When to Use

- Locale detection from Accept-Language header
- Redirect users to their preferred locale
- Redirect early with auth + i18n combined (authorization stays where the data is read)
- Domain-based locale routing

## Why proxy.ts (Next.js 16)

| middleware.ts | proxy.ts |
|---------------|----------|
| Deprecated | Recommended |
| Runs after routing | Runs before routing |
| Limited access | Full request access |

## Basic Setup

```typescript
// proxy.ts (root level)
import createMiddleware from 'next-intl/middleware'
import { routing } from '@/modules/cores/i18n/src/config/routing'

export default createMiddleware(routing)

export const config = {
  matcher: ['/', '/(es|en|de)/:path*']
}
```

## Middleware Options

`createMiddleware` takes only the routing config (next-intl 4): detection, cookie and prefix
options live in `defineRouting`, shared by the proxy and the navigation APIs.

```typescript
// modules/cores/i18n/src/config/routing.ts
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['en', 'es', 'de'],
  defaultLocale: 'en',
  localeDetection: true,
  localeCookie: { name: 'NEXT_LOCALE', maxAge: 60 * 60 * 24 * 365 },
  localePrefix: 'as-needed'
})
```

## Combined Auth + i18n

The proxy only redirects early; it is not an authorization boundary (https://nextjs.org/blog/december-2026-security-release). Authorize where the data is read: pages, layouts, Server Actions, Route Handlers or a data access layer (`verifySession()`, see the `nextjs-16` skill, `proxy.md`). A pathname check that runs before the next-intl middleware can be bypassed with non-normalized paths such as `/en/ad%09min` or `/en/%61dmin` (GHSA-xccw-x2vr-f6qm, fixed in next-intl 4.17.3), and Next.js decodes dynamic segments, so `/%65n/admin` still reaches `app/[locale]/admin`. If you check pathnames anyway, list the public pathnames and redirect everything else, never list the protected ones:

```typescript
// proxy.ts
import createMiddleware from 'next-intl/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { routing } from '@/modules/cores/i18n/src/config/routing'

const intlMiddleware = createMiddleware(routing)

/** Pathnames (without the locale prefix) reachable without a session cookie. */
const PUBLIC_PATHS = new Set(['/', '/login', '/signup'])

export default function proxy(request: NextRequest) {
  // Skip API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  // Optimistic redirect: allow the public list, send everything else to the login page.
  const path = request.nextUrl.pathname.replace(/^\/(en|es|de)(?=\/|$)/, '') || '/'
  if (!PUBLIC_PATHS.has(path) && !request.cookies.has('token')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ['/((?!api/|_next/|.*\\..*).*)']
}
```

The matcher skips only the `api/` and `_next/` segments (`/api-keys` still goes through the proxy). A path that contains a dot (`/robots.txt`) skips the proxy too, which is one more reason to check the session on the server.

## Matcher Patterns

```typescript
// All pages except static files
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
```

```typescript
// Or only specific locales
export const config = {
  matcher: ['/', '/(en|es|de)/:path*'],
}
```

## Domain-Based Routing

Each domain lists the `locales` it serves (required).

```typescript
export default createMiddleware(
  defineRouting({
    locales: ['en', 'es'],
    defaultLocale: 'en',
    domains: [
      { domain: 'example.com', defaultLocale: 'en', locales: ['en'] },
      { domain: 'example.es', defaultLocale: 'es', locales: ['es'] }
    ]
  })
)
```
