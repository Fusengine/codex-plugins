---
name: users
description: Understand user data model, lifecycle, custom fields, account linking, and user operations
when-to-use: understanding user model, extending user type, user lifecycle, multiple accounts
keywords: users, user model, account linking, custom fields, user lifecycle, authentication
priority: medium
requires: server-config.md
related: user-accounts.md, concepts/oauth.md
---

# Better Auth Users Concept

## When to Use

- Understanding user data model
- Extending user fields
- Implementing user management
- Account linking strategies

## User Lifecycle

```
1. Sign Up → User created → Account linked → Session created
2. Sign In → Credentials verified → Session created
3. OAuth → Provider validates → User created/linked → Session created
4. Sign Out → Session deleted
5. Delete → User + Accounts + Sessions removed
```

## User Model

```typescript
interface User {
  id: string                  // Unique identifier
  email: string               // Primary identifier
  emailVerified: boolean      // Email confirmation status
  name: string                // Display name
  image?: string              // Avatar URL
  createdAt: Date
  updatedAt: Date
}
```

## Extending Users

```typescript
export const auth = betterAuth({
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "user", input: false },  // input: false stops clients setting it at sign-up
      plan: { type: "string", defaultValue: "free", input: false },
      stripeCustomerId: { type: "string", required: false, input: false }
    }
  }
})
```

## User vs Account

```text
One User can have many Accounts
User (id: "u1", email: "john@example.com")
  ├── Account (providerId: "credential", password hash)
  ├── Account (providerId: "google", accountId: "g123")
  └── Account (providerId: "github", accountId: "gh456")
```

## User Operations

```typescript
// Update the signed-in user
await authClient.updateUser({ name: "New Name" })

// Delete the signed-in user (enable it first: user: { deleteUser: { enabled: true } })
await authClient.deleteUser()
```

Admin operations come from the admin plugin and need a signed-in admin:

```typescript
import { betterAuth } from "better-auth"
import { admin } from "better-auth/plugins"
import { headers } from "next/headers"

export const auth = betterAuth({ plugins: [admin()] })

await auth.api.adminUpdateUser({ body: { userId: "u1", data: { role: "admin" } }, headers: await headers() })
await auth.api.removeUser({ body: { userId: "u1" }, headers: await headers() })
```
