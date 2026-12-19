---
name: middleware
description: Astro 7 middleware — request/response interception, auth, redirects, locals
when-to-use: auth guards, redirects, request logging, setting locals
keywords: middleware, locals, auth, redirect, request, response
priority: medium
---

# Astro 7 Middleware

## When to Use

- Protecting routes with authentication checks
- Redirecting based on cookies or headers
- Setting shared data via `locals` for all routes
- Logging requests

## Basic Structure

```typescript
// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  // Before handler
  const response = await next();
  // After handler
  return response;
});
```

## Auth Guard Pattern

```typescript
import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async ({ cookies, locals, redirect, url }, next) => {
  const token = cookies.get('session')?.value;
  // Resolve the token on the server (session lookup, expiry included):
  // null when the cookie is missing, forged or expired.
  locals.user = token ? await getUserFromSession(token) : null;

  if (url.pathname.startsWith('/dashboard') && !locals.user) {
    return redirect('/login');
  }

  return next();
});
```

## Setting Locals

```typescript
// middleware.ts
export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.user = await getUser(context.cookies);
  return next();
});
```

```astro
---
// src/pages/dashboard.astro
const { user } = Astro.locals;
---
```
