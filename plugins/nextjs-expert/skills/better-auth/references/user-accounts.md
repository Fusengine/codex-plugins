---
name: user-accounts
description: Manage user profiles, custom fields, OAuth account linking, and user lifecycle
when-to-use: user management, custom user fields, account linking, profile updates, user deletion
keywords: user model, account linking, custom fields, updateUser, linkSocial, user lifecycle
priority: medium
requires: server-config.md, concepts/users.md
related: concepts/users.md, concepts/oauth.md
---

# Better Auth User & Accounts

## When to Use

- Managing user profiles and custom fields
- Linking multiple OAuth providers to one user
- User lifecycle hooks (welcome emails, sync)
- Admin user management

## Why User & Account Models

| Model | Purpose |
|-------|---------|
| User | Core identity (email, name, image) |
| Account | OAuth provider connections |
| Custom fields | Business logic (role, plan) |
| Hooks | Side effects on CRUD |

## User Model

```typescript
interface User {
  id: string; email: string; emailVerified: boolean
  name: string; image?: string; createdAt: Date; updatedAt: Date
}
```

## Custom Fields

```typescript
export const auth = betterAuth({
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "user", input: false },  // input: false stops clients setting it at sign-up
      plan: { type: "string", defaultValue: "free", input: false }
    }
  }
})
```

## Update User

```typescript
// Client
await authClient.updateUser({ name: "New Name", image: "https://..." })

// Server: updates the signed-in user (session from the request headers)
await auth.api.updateUser({ body: { name: "New" }, headers: await headers() })
```

As admin (needs the admin plugin):

```typescript
import { betterAuth } from "better-auth"
import { admin } from "better-auth/plugins"
import { headers } from "next/headers"

export const auth = betterAuth({ plugins: [admin()] })

await auth.api.adminUpdateUser({ body: { userId: "user_123", data: { role: "admin" } }, headers: await headers() })
await auth.api.removeUser({ body: { userId: "user_123" }, headers: await headers() })
```

## Account Model (OAuth)

```typescript
interface Account {
  id: string; userId: string; providerId: string
  accountId: string; accessToken?: string; refreshToken?: string
}
```

## Link/Unlink Accounts

```typescript
await authClient.linkSocial({ provider: "github" })
const { data: accounts } = await authClient.listAccounts()
const github = accounts?.find((a) => a.providerId === "github")
if (github) await authClient.unlinkAccount({ accountId: github.id })
```

## Delete User

```typescript
// Self-delete (enable first: user: { deleteUser: { enabled: true } })
await authClient.deleteUser()
```

Admins delete other users with `auth.api.removeUser` (see Update User above).

## User Hooks

```typescript
databaseHooks: {
  user: {
    create: { after: async (user) => { await sendWelcomeEmail(user.email) } },
    update: { after: async (user) => { await syncToExternalSystem(user) } }
  }
}
```
