---
name: jwt
description: JWT token generation and validation
when-to-use: jwt tokens, token-based auth, api protection
keywords: JWT, JSON Web Token, tokens, api auth, verification
priority: low
requires: server-config.md
related: plugins/bearer.md
---

# Better Auth JWT Plugin

## When to Use

- Microservices token verification
- External service authorization
- Stateless token validation
- Cross-domain authentication

A JWT checked offline stays valid until it expires (`expirationTime`, 15 minutes below), even after the session is revoked or the user is banned: keep the lifetime short.

## Installation

```typescript
import { betterAuth } from "better-auth"
import { jwt } from "better-auth/plugins"

export const auth = betterAuth({
  plugins: [jwt({ jwks: { keyPairConfig: { alg: "RS256" } } })]
})
```

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { jwtClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({ plugins: [jwtClient()] })
```

## Get JWT Token

```typescript
const { data } = await authClient.token()
const token = data?.token
// eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
```

On the server: `await auth.api.getToken({ headers: await headers() })`. The token is also returned in the `set-auth-jwt` response header of `getSession` calls.

## JWKS Endpoint

```
GET /api/auth/jwks
```

Returns public keys for token verification.

## Verify Token (External)

```typescript
import { createRemoteJWKSet, jwtVerify } from "jose"

const JWKS = createRemoteJWKSet(new URL("https://yourapp.com/api/auth/jwks"))

const { payload } = await jwtVerify(token, JWKS, {
  issuer: "yourapp.com",
  audience: "yourapp"
})
console.log(payload)
```

## Configuration

```typescript
jwt({
  jwks: { keyPairConfig: { alg: "RS256" } },  // or ES256, EdDSA
  jwt: { expirationTime: "15m", issuer: "yourapp.com", audience: "yourapp" }
})
```

## Custom Claims

```typescript
jwt({
  jwt: {
    definePayload: ({ user }) => ({
      id: user.id,
      email: user.email,
      role: user.role
    })
  }
})
```

`definePayload` receives `{ user, session }` and returns the payload; use `getSubject` to change the `sub` claim (default `user.id`).
