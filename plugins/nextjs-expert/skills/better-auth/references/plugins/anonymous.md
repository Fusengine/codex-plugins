---
name: anonymous
description: Anonymous user sessions without authentication
when-to-use: anonymous sessions, user tracking before signup, temp users
keywords: anonymous, guest users, temp sessions, tracking
priority: low
requires: server-config.md, session.md
related: plugins/overview.md
---

# Better Auth Anonymous Plugin

## When to Use

- Guest checkout in e-commerce
- Try-before-signup experiences
- Progressive user onboarding
- Data collection before account creation

## Overview
Allow users to use your app without creating an account, then link to a real account later. Anyone can create an anonymous session without proving anything: rate limit `/sign-in/anonymous` (`rate-limiting.md`) and clean up stale anonymous users.

## Installation

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { anonymous } from "better-auth/plugins"

export const auth = betterAuth({
  plugins: [anonymous()]
})
```

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { anonymousClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [anonymousClient()]
})
```

## Usage

### Sign In Anonymously
```typescript
const { signIn } = authClient

await signIn.anonymous()
```

### Check if Anonymous
```typescript
const { data: session } = await authClient.getSession()
if (session?.user.isAnonymous) {
  // Show "Create Account" prompt
}
```

### Link to Real Account
There is no `linkAccount` method. The user links by signing in or signing up normally while the anonymous session is active; the plugin then runs `onLinkAccount` and deletes the anonymous user.

```typescript
// Link via email/password (sign up or sign in)
await authClient.signUp.email({
  email: "user@example.com",
  password: "password123",
  name: "Jane"
})

// Link via OAuth
await authClient.signIn.social({
  provider: "google"
})
```

The hook also runs after magic link, email OTP, passkey and phone number verification.

## Configuration

```typescript
anonymous({
  emailDomainName: "anonymous.yourapp.com",  // Domain of the generated temp email
  onLinkAccount: async ({ anonymousUser, newUser }) => {
    // Migrate anonymous user data
    await migrateUserData(anonymousUser.user.id, newUser.user.id)
  },
  disableDeleteAnonymousUser: false  // true keeps the anonymous user after linking
})
```

## Data Migration

```typescript
anonymous({
  onLinkAccount: async ({ anonymousUser, newUser }) => {
    // Move cart items
    await db.cart.updateMany({
      where: { userId: anonymousUser.user.id },
      data: { userId: newUser.user.id }
    })
    // Move saved preferences
    await db.preferences.updateMany({
      where: { userId: anonymousUser.user.id },
      data: { userId: newUser.user.id }
    })
  }
})
```

Both arguments are `{ user, session }` pairs, so read the id from `.user.id`.

## Use Cases
- Guest checkout in e-commerce
- Try before signup
- Progressive onboarding
