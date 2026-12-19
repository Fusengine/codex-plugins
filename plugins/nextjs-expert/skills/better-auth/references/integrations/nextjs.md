---
name: nextjs
description: Next.js integration guide for App Router and Server Components
when-to-use: next.js app router, server components, server actions, proxy.ts
keywords: Next.js, integration, app router, server components, server actions
priority: high
requires: installation.md, basic-usage.md
related: server-actions.md, middleware.md
---

# Better Auth Next.js Integration

## When to Use

- Next.js App Router setup
- Server Components with auth
- Server Actions with session
- proxy.ts optimistic redirect (authorization stays in Server Components, Server Actions and Route Handlers)

## Why Next.js Specific

| Feature | Next.js Pattern |
|---------|-----------------|
| API route | `toNextJsHandler` |
| Server Components | `headers()` async |
| Server Actions | `"use server"` |
| Early redirect | `proxy.ts` (v16+), never the only check |

## API Route

```typescript
// app/api/auth/[...all]/route.ts
import { auth } from "@/modules/auth/src/services/auth"
import { toNextJsHandler } from "better-auth/next-js"
export const { GET, POST } = toNextJsHandler(auth)
```

## Server Components

```typescript
// app/dashboard/page.tsx
import { auth } from "@/modules/auth/src/services/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export default async function Dashboard() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")
  return <div>Welcome {session.user.name}</div>
}
```

## Server Actions

```typescript
"use server"
import { auth } from "@/modules/auth/src/services/auth"
import { headers } from "next/headers"

export async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user
}
```

## proxy.ts (Next.js 16+)

```typescript
// proxy.ts
import { auth } from "@/modules/auth/src/services/auth"
import { NextRequest, NextResponse } from "next/server"

/** Pathnames reachable without a session; everything else redirects to /login. */
const PUBLIC_PATHS = new Set(["/", "/login", "/signup"])

export default async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session && !PUBLIC_PATHS.has(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/login", request.url))
  }
  return NextResponse.next()
}

// Skips only the `api/` and `_next/` segments. A path that contains a dot (`/robots.txt`) skips
// the proxy too: keep checking the session on the server in pages, Server Actions and Route Handlers.
export const config = {
  matcher: ["/((?!api/|_next/|.*\\..*).*)"]
}
```

## Client Components

```typescript
"use client"
import { authClient } from "@/modules/auth/src/hooks/auth-client"

export function LoginButton() {
  const { signIn } = authClient
  return <button onClick={() => signIn.social({ provider: "google" })}>Sign in</button>
}

export function UserNav() {
  const { data: session, isPending } = authClient.useSession()
  if (isPending) return <div>Loading...</div>
  if (!session) return <LoginButton />
  return <div>{session.user.name}</div>
}
```
