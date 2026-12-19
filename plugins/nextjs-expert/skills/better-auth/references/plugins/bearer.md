---
name: bearer
description: Bearer token authentication for API access
when-to-use: api authentication, bearer tokens, token-based access
keywords: bearer token, api auth, token authentication
priority: low
requires: server-config.md
related: plugins/jwt.md, plugins/api-key.md
---

# Better Auth Bearer Plugin

## When to Use

- API integrations and webhooks
- CLI tools and scripts
- Server-to-server authentication
- Mobile apps without cookie support

## Overview
The bearer plugin lets a client send the session token in an `Authorization: Bearer` header instead of a cookie. It adds no endpoints and has no client plugin: the token is the session token the server returns in the `set-auth-token` response header after sign-in.

Use it only for APIs that cannot use cookies; a leaked token is a leaked session.

## Installation

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { bearer } from "better-auth/plugins"

export const auth = betterAuth({
  // requireSignature: only the signed value of `set-auth-token` is accepted. With the default `bearer()`,
  // the raw session token stored in the database also works as a Bearer token, so anyone who can
  // read a session row (a leaked backup, a log line) can sign in as that user.
  plugins: [bearer({ requireSignature: true })]
})
```

## Obtain the Token

Keep the token in the platform's secure store (the OS keychain on mobile, a credentials file readable only by the user for a CLI), never in `localStorage` or `sessionStorage`: any script running on a web page, such as an injected XSS payload or a compromised dependency, can read those and take over the session. A browser web app should use the session cookie instead of this plugin.

```typescript
import { createAuthClient } from "better-auth/react"
import * as SecureStore from "expo-secure-store"

export const authClient = createAuthClient({
  fetchOptions: {
    // Store the token every time the server returns one
    onSuccess: async (ctx) => {
      const authToken = ctx.response.headers.get("set-auth-token")
      if (authToken) await SecureStore.setItemAsync("bearer_token", authToken)
    }
  }
})
```

A cross-origin browser client can read `set-auth-token` only if the server lists it in `Access-Control-Expose-Headers`.

## Send the Token

```typescript
import { createAuthClient } from "better-auth/react"
import * as SecureStore from "expo-secure-store"

export const authClient = createAuthClient({
  fetchOptions: {
    auth: {
      type: "Bearer",
      token: async () => (await SecureStore.getItemAsync("bearer_token")) ?? ""
    }
  }
})

// Per request
await authClient.listSessions({
  fetchOptions: { headers: { Authorization: `Bearer ${token}` } }
})
```

Outside the auth client, any HTTP client works:

```typescript
fetch("/api/data", {
  headers: { Authorization: `Bearer ${token}` }
})
```

## Server-Side Verification

```typescript
// In API route
import { auth } from "@/modules/auth/src/services/auth"

export async function GET(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers
  })

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  return Response.json({ data: "..." })
}
```

## Configuration

```typescript
bearer({
  requireSignature: true  // Only accept signed tokens (the value of `set-auth-token`); keep it on
})
```

`requireSignature` is the only option; leave it on (the default is off and accepts the raw database token). For long-lived machine credentials with names, expiry and permissions, use the API key plugin instead (`plugins/api-key.md`).

## Use Cases
- API integrations
- CLI tools
- Server-to-server auth
- Mobile apps without cookie support
