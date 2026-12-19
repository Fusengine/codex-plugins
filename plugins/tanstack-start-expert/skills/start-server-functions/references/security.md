---
name: security
description: Auth enforcement, CSRF, and caching for server functions
when-to-use: Protecting a server function, configuring CSRF, setting Cache-Control on responses
keywords: auth, csrf, createCsrfMiddleware, cache-control, same-origin, beforeLoad, security
priority: high
requires: creating.md
related: calling.md
---

# Server Function Security

## Overview

Server functions are same-origin RPC endpoints reachable independently of the
route that renders the calling UI. Security lives on the endpoint, not the
route.

---

## The Endpoint Is the Boundary (critical)

A `beforeLoad` redirect guards the route's UI. It does **not** run when the RPC
is called directly, so it never protects the data.

```tsx
// Wrong — route guard does not reach the handler
const getMyOrders = createServerFn({ method: 'GET' })
  .handler(async () => db.orders.findMany()) // anyone can call the RPC

// Correct — auth enforced on the handler via middleware
const getMyOrders = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    db.orders.findMany({ where: { userId: context.session.userId } }),
  )
```

Attach `authMiddleware` (or an in-handler session check) to **every** function
that reads or writes private data. See the start-middleware skill for the
`authMiddleware` factory.

---

## CSRF Protection

Start provides `createCsrfMiddleware()` and installs it **automatically** for
server functions **unless** you define a custom `src/start.ts`. If you do, add
it explicitly:

```tsx
// src/start.ts
import { createStart, createCsrfMiddleware } from '@tanstack/react-start'

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
})

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware],
}))
```

It verifies same-origin browser metadata (`Sec-Fetch-Site`, `Origin`,
`Referer`). For a different public origin, pass
`createCsrfMiddleware({ origin: 'https://app.example.com' })`.

---

## Cache-Control for Authenticated Responses (critical)

`Cache-Control: public` lets any shared CDN/proxy serve one user's response to
the next — a cross-tenant leak for identity-dependent data.

| Response depends on… | Header |
|----------------------|--------|
| Nothing (byte-identical for all) | `public, max-age=N` |
| Session/user/tenant | `private, max-age=N` + `Vary: Cookie, Authorization` |
| Sensitive data | `no-store` |

```tsx
import { setResponseHeaders } from '@tanstack/react-start/server'

setResponseHeaders(new Headers({
  'Cache-Control': 'private, max-age=60',
  Vary: 'Cookie, Authorization',
}))
```

---

## Patched Minimum Versions

Source: https://github.com/TanStack/router/security/advisories (checked 2026-12-12).

| Advisory | Severity | Affected | Fixed in |
|----------|----------|----------|----------|
| [GHSA-qx66-fv34-fjm8](https://github.com/TanStack/router/security/advisories/GHSA-qx66-fv34-fjm8) (CVE-2026-102989) — unauthenticated reflected XSS in server-function responses | critical | `@tanstack/react-start` and `@tanstack/start-server-core` from 1.143.12 | `@tanstack/react-start` 1.168.60, `@tanstack/start-server-core` 1.169.39 |
| [GHSA-9m65-766c-r333](https://github.com/TanStack/router/security/advisories/GHSA-9m65-766c-r333) — inbound server-function request could invoke a sibling client-referenced server function | medium | `@tanstack/start-server-core` before 1.167.30 | `@tanstack/start-server-core` 1.167.30 |
| [GHSA-g7cv-rxg3-hmpx](https://github.com/TanStack/router/security/advisories/GHSA-g7cv-rxg3-hmpx) (CVE-2026-45321) — malware in 42 `@tanstack/*` packages that exfiltrates cloud credentials, GitHub tokens and SSH keys | critical | two published versions per package, for example `@tanstack/react-router` 1.169.5 and 1.169.8, `@tanstack/react-start` 1.167.68 and 1.167.71 | next version: `@tanstack/react-router` 1.169.9, `@tanstack/react-start` 1.167.72 |

- Floor for an existing app: `@tanstack/react-start` 1.168.60 or later. New work takes the current release (1.170.1 depends on `@tanstack/start-server-core` 1.169.46).
- GHSA-g7cv-rxg3-hmpx: 84 malicious versions were published on 2026-05-11. Audit the lockfile for them; a developer or CI machine that installed one that day is compromised, so rotate every credential reachable from the install process (the advisory lists the manifest check: an `optionalDependencies` entry for `@tanstack/setup`).
- GHSA-9m65-766c-r333 is not an auth bypass: it only reaches server functions already callable at `/_serverFn/`. Its documented workaround applies regardless: every client-exposed `createServerFn` carries `.validator(...)` (the advisory writes the deprecated name `.inputValidator`) and auth middleware.
- The XSS fix limits client-supplied server-function input to public fields and validates responses at the server boundary; a WAF rule on the `x-tsr-serverFn` header is only a stopgap (the header is client-controlled, not authentication).

---

## Server Context Utilities

Available from `@tanstack/react-start/server` inside a handler:

| Utility | Purpose |
|---------|---------|
| `getRequest()` | Full `Request` object |
| `getRequestHeader(name)` | Read one request header |
| `setResponseHeader(name, value)` | Set one response header |
| `setResponseHeaders(headers)` | Set multiple via a `Headers` object |
| `setResponseStatus(code)` | Set the HTTP status code |

---

## Best Practices

### Do
- Enforce auth in the handler/middleware of every private-data function
- Add CSRF middleware explicitly when you own `src/start.ts`
- Default cache headers to `private`/`no-store` for identity-dependent data

### Don't
- Treat `beforeLoad` as the data boundary
- Use `Cache-Control: public` on anything reading a session or cookie
- Read `process.env` at module scope (leaks to client, undefined on edge)

---

## Common Mistakes

| Mistake | Fix |
|---------|-----|
| Only the route is guarded | Add `authMiddleware` to the function |
| Custom `src/start.ts`, no CSRF | Add `createCsrfMiddleware()` explicitly |
| Auth'd data cached `public` | Switch to `private` + `Vary`, or `no-store` |

---

## Related References

- [creating.md](creating.md) — building the function
- [calling.md](calling.md) — invoking safely

## Related Templates

- [crud-server-functions.md](templates/crud-server-functions.md) — auth in a handler
