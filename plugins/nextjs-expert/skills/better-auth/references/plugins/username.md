---
name: username
description: Username-based authentication with email fallback
when-to-use: username login, alternative to email login, community features
keywords: username, usernames, login, alternative auth, community
priority: low
requires: server-config.md
related: basic-usage.md
---

# Better Auth Username Plugin

## When to Use

- Gaming or social platforms
- Public profiles with @handles
- Email-optional applications
- Community-based products

## Overview
Enable username-based authentication alongside or instead of email.

## Installation

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { username } from "better-auth/plugins"

export const auth = betterAuth({
  plugins: [username()]
})
```

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { usernameClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [usernameClient()]
})
```

## Usage

### Sign Up with Username
```typescript
const { signUp } = authClient

await signUp.email({
  email: "user@example.com",
  password: "password123",
  username: "johndoe",
  name: "John Doe"
})
```

### Sign In with Username
```typescript
const { signIn } = authClient

await signIn.username({
  username: "johndoe",
  password: "password123"
})
```

## Configuration

```typescript
username({
  minUsernameLength: 3,   // Default 3
  maxUsernameLength: 20   // Default 30
})
```

The default validator accepts letters, numbers, underscores and dots.

## Custom Validation

```typescript
username({
  // Return true to accept the username, false to reject it
  usernameValidator: (username) => {
    const reserved = ["admin", "root", "system"]
    return !reserved.includes(username.toLowerCase())
  }
})
```

## Check Username Availability

```typescript
const { data } = await authClient.isUsernameAvailable({
  username: "johndoe"
})
// { available: true } or { available: false }
```

This tells anyone which usernames exist: rate limit it (`rate-limiting.md`).

## Update Username

```typescript
await authClient.updateUser({
  username: "newusername"
})
```
