---
name: security
description: Implement security measures including CSRF, rate limiting, passwords, and secure cookies
when-to-use: production deployment, security hardening, compliance checklist, protecting against attacks
keywords: CSRF protection, rate limiting, password hashing, secure cookies, brute force, XSS, CSRF
priority: high
requires: server-config.md, session.md
related: middleware.md, rate-limiting.md, concepts/security.md
---

# Better Auth Security

## Threat Model

| Attack | Protection | Built-in |
|--------|------------|----------|
| **XSS** | HTTP-only cookies keep the token unreadable by scripts; an injected script can still act as the user, so escape output and set a CSP | Partly |
| **CSRF** | SameSite + origin check | Yes |
| **Brute Force** | Rate limiting (3 sign-in attempts per 10 s by default) | Yes |
| **Session Hijack** | Secure cookies, session expiry, session revocation (delayed by `cookieCache` when enabled) | Yes |
| **Clickjacking** | X-Frame-Options | Manual |

## CSRF Protection

Built-in via non-simple headers, origin validation, SameSite=Lax cookies.

```typescript
// Disable (not recommended)
advanced: { disableCSRFCheck: true }
```

## Trusted Origins

```typescript
export const auth = betterAuth({
  trustedOrigins: ["https://yourapp.com", "https://admin.yourapp.com"]
})
```

## Secure Cookies

```typescript
advanced: {
  useSecureCookies: true  // Force HTTPS
}
```

The cookie stays on the exact host that set it. Do not share it with subdomains unless you must (`crossSubDomainCookies: { enabled: true, domain: ".yourapp.com" }`): every subdomain, including a forgotten one, a marketing site or a customer-controlled `customer.yourapp.com`, then receives the session cookie, and a takeover or XSS on any of them steals the session. If you do share it, list only subdomains you fully control and add each one to `trustedOrigins`.

## Password Requirements

```typescript
import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { haveIBeenPwned } from "better-auth/plugins"

/** Throws when the password is too weak. One function for the hook below and for every server call to `auth.api.setPassword`. */
export function assertStrongPassword(password: string) {
  if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new APIError("BAD_REQUEST", { message: "Password needs an uppercase letter and a number" })
  }
}

// Every HTTP route that stores a password, with the body field that carries it
const passwordFields: Record<string, string> = {
  "/sign-up/email": "password",
  "/change-password": "newPassword",
  "/reset-password": "newPassword",
  "/email-otp/reset-password": "password",
  "/phone-number/reset-password": "newPassword",
  "/admin/create-user": "password",
  "/admin/set-user-password": "newPassword"
}

export const auth = betterAuth({
  emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
  hooks: {
    // There is no password-strength callback: a `before` hook checks the routes above.
    // Do not put the rule in `password.hash`: it also runs at sign-in, so a weak password
    // would get 400 for an address that has no account and 401 for one that has,
    // and anyone can then test which addresses are registered.
    before: createAuthMiddleware(async (ctx) => {
      const field = passwordFields[ctx.path]
      if (!field) return
      const password = (ctx.body as Record<string, unknown> | undefined)?.[field]
      // An admin may create an account without a password: nothing to check then
      if (typeof password === "string") assertStrongPassword(password)
    })
  },
  plugins: [haveIBeenPwned()]  // Rejects passwords found in known breaches, on its own list of routes
})
```

`auth.api.setPassword` is server-only and has no route: the hook sees the path `/` and does nothing. Call the same check in the Server Action before it, and add a line to `passwordFields` for any plugin of yours that stores a password:

```typescript
"use server"
import { headers } from "next/headers"
import { auth, assertStrongPassword } from "@/modules/auth/src/services/auth"

export async function setPassword(newPassword: string) {
  assertStrongPassword(newPassword)
  await auth.api.setPassword({ body: { newPassword }, headers: await headers() })
}
```

## Brute Force Protection

There is no account-lockout option on `emailAndPassword`. Limit attempts with rate limiting (the default already allows 3 sign-in attempts per 10 seconds):

```typescript
rateLimit: {
  customRules: {
    "/sign-in/email": { window: 60 * 15, max: 5 }  // 5 attempts per 15 minutes
  }
}
```

## Session Security

```typescript
session: {
  expiresIn: 60 * 60 * 24 * 7,  // 7 days max
  updateAge: 60 * 60 * 24       // Rotate daily
}
```

Revoking a session (`revokeSession`, `revokeOtherSessions`, an admin ban) deletes it from the database, so the next read refuses it. That holds as long as `session.cookieCache` is off, which is the default. A password reset does not sign the other devices out unless you set `emailAndPassword: { revokeSessionsOnPasswordReset: true }`. With the cache on, a revoked session keeps answering as signed in until the cached cookie expires (`maxAge`, 5 minutes in the usual setting): see `session.md`.

## Environment Variables

```bash
# Generate secure secret (32+ bytes)
BETTER_AUTH_SECRET=$(openssl rand -base64 32)
BETTER_AUTH_URL=https://yourapp.com
```

## Security Headers (proxy.ts)

```typescript
export default function proxy(request: NextRequest) {
  const response = NextResponse.next()
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  return response
}
```

## Checklist

- [ ] `BETTER_AUTH_SECRET` is 32+ random bytes
- [ ] `useSecureCookies: true` in production
- [ ] `trustedOrigins` configured
- [ ] Password rules enforced in a `before` hook on every HTTP route that stores a password, and the same check before `auth.api.setPassword` (not in `password.hash`, which would reveal which addresses have an account)
- [ ] Rate limits set for sign-in, sign-up and password reset
- [ ] Security headers in proxy.ts
- [ ] Fields that grant access (`role`, `plan`, `organizationId`) have `input: false`
- [ ] Every protected page or route checks `auth.api.getSession`; the proxy cookie check is only a redirect
- [ ] No session token in `localStorage` (the bearer plugin is for mobile apps, CLIs and extensions)
- [ ] Sign-up policy decided: open, invitation only, or `disableSignUp: true`
- [ ] `session.cookieCache` off, or its revocation delay accepted
