---
name: cookies
description: Understand cookie strategy, security attributes, and cross-domain authentication
when-to-use: understanding cookies, security configuration, cross-domain auth, cookie debugging
keywords: cookies, http-only, secure, sameSite, session cookie, csrf protection, cross-domain
priority: medium
requires: session.md, security.md
related: session.md, concepts/sessions.md, concepts/security.md
---

# Better Auth Cookies Concept

## When to Use

- Understanding cookie strategy
- Cross-domain authentication
- Cookie security configuration
- Debugging cookie issues

## Session Cookie

```
better-auth.session_token=abc123...
HttpOnly: true
Secure: true (production)
SameSite: Lax
Path: /
MaxAge: 604800 (7 days)
```

## Cookie Structure

Names are prefixed (`better-auth.` by default, see `advanced.cookiePrefix`):

| Cookie | Purpose |
|--------|---------|
| `session_token` | Main session identifier |
| `session_data` | Signed session cache (only with `session.cookieCache`) |
| `dont_remember` | Set when the user signed in without "remember me" |
| `account_data` | Account data cookie (only with `account.storeAccountCookie`) |

## Configuration

```typescript
export const auth = betterAuth({
  advanced: {
    cookiePrefix: "myapp",  // myapp.session_token
    useSecureCookies: true,
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/"
    }
  }
})
```

The cookie stays on the host that set it. Adding `domain: ".myapp.com"` sends it to every subdomain (see Cross-Domain Auth below for the risk).

## Cross-Domain Auth

Sharing the cookie with `.myapp.com` means every subdomain receives the session cookie, including a forgotten host, a marketing site or a customer-controlled `customer.myapp.com`. A takeover or XSS on any one of them steals the session. Use it only when every subdomain is fully yours, and list each one in `trustedOrigins`.

```typescript
// For subdomains sharing auth (app.myapp.com, admin.myapp.com)
export const auth = betterAuth({
  advanced: {
    crossSubDomainCookies: {
      enabled: true,
      domain: ".myapp.com"  // Shared across *.myapp.com
    }
  }
})
```

## Cookie Cache

```typescript
export const auth = betterAuth({
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5  // 5 min cache, reduces DB lookups
    }
  }
})
```

A revoked session keeps answering as signed in until this copy expires (up to 5 minutes here). See `session.md` for `disableCookieCache`.

## Security Notes

- `HttpOnly` stops scripts from reading the cookie (an XSS can still make requests as the user)
- `Secure` requires HTTPS
- `SameSite=Lax` withholds the cookie on cross-site POST requests; the origin check covers the rest
- Session token is cryptographically random
- Never store sensitive data in cookies directly
