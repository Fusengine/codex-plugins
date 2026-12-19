---
name: passkey
description: WebAuthn/Passkey authentication for passwordless sign-in
when-to-use: passwordless auth, high-security requirements, webauthn, biometric login
keywords: passkey, webauthn, passwordless, biometric, fido2, hardware keys
priority: medium
requires: server-config.md
related: plugins/2fa.md, security.md
---

# Passkey Plugin (WebAuthn)

## When to Use

- Passwordless authentication strategy
- Phishing-resistant login requirements
- Modern UX with biometrics/security keys
- Apple/Google passkey ecosystem

## Server Configuration

The plugin is its own package, `@better-auth/passkey` (`bun add @better-auth/passkey`), with a `/client` entry point. `better-auth/plugins/passkey` and `passkeyClient` from `better-auth/client/plugins` do not exist.

```typescript
// lib/auth.ts
import { betterAuth } from "better-auth"
import { passkey } from "@better-auth/passkey"

export const auth = betterAuth({
  plugins: [
    passkey({
      rpID: "localhost", // Development only: use your real domain in production (see Production Configuration)
      rpName: "My App",
      origin: process.env.BETTER_AUTH_URL
    })
  ]
})
```

## Client Configuration

```typescript
// lib/auth-client.ts
import { createAuthClient } from "better-auth/react"
import { passkeyClient } from "@better-auth/passkey/client"

export const authClient = createAuthClient({
  plugins: [passkeyClient()]
})
```

## Register Passkey

```typescript
// User must be logged in first
const { data, error } = await authClient.passkey.addPasskey({
  name: "My MacBook" // Optional device name
})

if (error) {
  console.error("Failed to register passkey")
}
```

## Sign In with Passkey

```typescript
const { data, error } = await authClient.signIn.passkey()

if (error) {
  console.error("Passkey authentication failed")
} else {
  // User is now logged in
  router.push("/dashboard")
}
```

## List User Passkeys

```typescript
const { data } = await authClient.passkey.listUserPasskeys()

// Returns array of registered passkeys
// { id, name, createdAt, deviceType, backedUp, ... }
```

## Delete Passkey

```typescript
await authClient.passkey.deletePasskey({
  id: "passkey_xxx"
})
```

## Production Configuration

```typescript
passkey({
  rpID: "example.com",
  rpName: "Example App",
  origin: "https://example.com"
})
```

## Browser Support

Passkeys need a browser and an operating system that support WebAuthn. Check at runtime instead of relying on a version list:
```typescript
if (window.PublicKeyCredential) {
  // Passkeys supported
}
```
