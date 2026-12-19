---
name: apple
description: Apple OAuth provider setup and configuration
when-to-use: apple oauth, ios apps, sign in with apple
keywords: Apple, OAuth, iOS, sign-in with apple, authentication
priority: medium
requires: server-config.md, providers/overview.md
related: providers/overview.md, concepts/oauth.md
---

# Better Auth Apple Provider

## When to Use

- iOS/macOS native apps
- App Store requirement compliance
- Privacy-focused users
- Apple ecosystem products

## Why Apple

| Consideration | Value |
|---------------|-------|
| iOS requirement | Mandatory if other social |
| Privacy | Hide My Email option |
| Device auth | Face/Touch ID |
| User trust | Apple security reputation |

## Setup

### 1. Apple Developer Account
1. Go to [Apple Developer](https://developer.apple.com)
2. Certificates, Identifiers & Profiles > Identifiers
3. Create App ID with "Sign in with Apple" capability
4. Create Services ID for web authentication

### 2. Generate Private Key
1. Keys > Create Key
2. Enable "Sign in with Apple"
3. Download `.p8` file

### 3. Configuration

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"

export const auth = betterAuth({
  socialProviders: {
    // A provider can be an async function, so the client secret is generated at startup
    apple: async () => ({
      clientId: process.env.APPLE_CLIENT_ID!,  // Services ID
      clientSecret: await generateAppleClientSecret(
        process.env.APPLE_CLIENT_ID!,
        process.env.APPLE_TEAM_ID!,
        process.env.APPLE_KEY_ID!,
        process.env.APPLE_PRIVATE_KEY!
      ),
      appBundleIdentifier: process.env.APPLE_APP_BUNDLE_IDENTIFIER  // Optional: native ID-token sign-in
    })
  },
  // Apple posts the callback from this origin
  trustedOrigins: ["https://appleid.apple.com"]
})
```

### 4. Generate Client Secret (JWT)

Apple wants a JWT signed with your `.p8` key as the client secret. It must not expire more than six months ahead, so generate it from configuration (180 days here) instead of pasting a static token:

```typescript
import { SignJWT, importPKCS8 } from "jose"

export async function generateAppleClientSecret(clientId: string, teamId: string, keyId: string, privateKey: string) {
  const key = await importPKCS8(privateKey.replace(/\\n/g, "\n"), "ES256")
  return new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: keyId })
    .setIssuer(teamId)
    .setSubject(clientId)
    .setAudience("https://appleid.apple.com")
    .setIssuedAt()
    .setExpirationTime("180d")
    .sign(key)
}
```

## Client Usage

```typescript
const { signIn } = authClient
await signIn.social({ provider: "apple" })
```

## Important Notes

- Apple only returns email on first sign-in
- User can hide email (relay address)
- Name only provided on first authorization

## Environment Variables

```bash
APPLE_CLIENT_ID=com.yourapp.web        # Services ID
APPLE_TEAM_ID=XXXXXXXXXX
APPLE_KEY_ID=XXXXXXXXXX
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
```
