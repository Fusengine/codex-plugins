---
name: api-key
description: API key generation and management for service-to-service auth
when-to-use: api keys, service authentication, third-party access
keywords: API key, service auth, third-party, key management
priority: low
requires: server-config.md
related: plugins/bearer.md, plugins/jwt.md
---

# Better Auth API Key Plugin

## When to Use

- Developer API access
- Long-lived automation credentials
- Service account authentication
- Integration key management

## Overview
Generate and manage API keys for programmatic access. The plugin ships as its own package, `@better-auth/api-key`, with a `/client` entry point (`better-auth/plugins` does not export `apiKey`).

## Installation

```bash
bun add @better-auth/api-key
```

```typescript
import { betterAuth } from "better-auth"
import { apiKey } from "@better-auth/api-key"

export const auth = betterAuth({
  plugins: [apiKey()]
})
```

Then regenerate the schema (`npx auth@latest generate`).

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { apiKeyClient } from "@better-auth/api-key/client"

export const authClient = createAuthClient({
  plugins: [apiKeyClient()]
})
```

## Create API Key

```typescript
const { data: created } = await authClient.apiKey.create({
  name: "Production API",
  expiresIn: 60 * 60 * 24 * 365  // 1 year, in seconds
})
// created.key is the full key, returned only once; store it now
```

`permissions` (resource -> actions) can only be set from the server, not from the client; the client call returns `SERVER_ONLY_PROPERTY`:

```typescript
// Server only: no headers, so pass the owner explicitly
const created = await auth.api.createApiKey({
  body: {
    name: "Production API",
    userId: "user_123",
    permissions: { files: ["read", "write"] }
  }
})
```

## Use API Key

The plugin reads the key from the `x-api-key` header by default (`apiKeyHeaders` changes it).

```typescript
fetch("/api/data", {
  headers: { "x-api-key": created.key }
})
```

## List & Delete Keys

```typescript
// list() returns { apiKeys, total }, not an array
const { data } = await authClient.apiKey.list()
const keys = data?.apiKeys ?? []
await authClient.apiKey.delete({ keyId: "key_123" })
```

There is no `revoke` method: delete the key, or set `enabled: false` with `authClient.apiKey.update({ keyId, enabled: false })`.

## Configuration

```typescript
apiKey({
  defaultPrefix: "ba_",            // Key prefix
  defaultKeyLength: 32,            // Generated key length
  requireName: true,               // A name is mandatory on create
  enableMetadata: true,            // Allow metadata on keys
  keyExpiration: {
    defaultExpiresIn: 60 * 60 * 24 * 365,  // seconds
  },
  rateLimit: { enabled: true, timeWindow: 60_000, maxRequests: 100 },
  permissions: {
    defaultPermissions: { files: ["read"] }
  }
})
```

## Server Verification

```typescript
export async function GET(request: Request) {
  const key = request.headers.get("x-api-key")
  if (!key) return Response.json({ error: "Missing key" }, { status: 401 })

  const result = await auth.api.verifyApiKey({
    body: { key, permissions: { files: ["read"] } }
  })
  if (!result.valid) return Response.json({ error: "Invalid" }, { status: 401 })
  return Response.json({ data: "..." })
}
```

`enableSessionForAPIKeys: true` mocks a session for requests that carry a valid key. The package types mark it as not recommended for production, so prefer an explicit `verifyApiKey` call.
