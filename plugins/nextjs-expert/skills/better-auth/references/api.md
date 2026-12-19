---
name: api
description: API endpoints and server methods for authentication, user management, and sessions
when-to-use: direct API calls, server actions, API routes, custom implementations, debugging
keywords: auth.api, endpoints, /sign-up, /sign-in, /get-session, server API, error codes
priority: medium
requires: server-config.md, client.md
related: server-actions.md, errors.md
---

# Better Auth API Reference

## When to Use

- Direct API calls without SDK
- Server-side user management
- Custom integrations
- Debugging authentication flow

## Why Know the API

| Context | Usage |
|---------|-------|
| Server Actions | `auth.api.*` methods |
| Client | SDK wraps these endpoints |
| Debugging | Check network requests |
| Custom UI | Build own forms |

## Core Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/sign-up/email` | POST | Create account |
| `/sign-in/email` | POST | Email sign-in |
| `/sign-in/social` | POST | OAuth sign-in |
| `/sign-out` | POST | Sign out |
| `/get-session` | GET | Get session |
| `/update-user` | POST | Update profile |
| `/change-password` | POST | Change password |
| `/request-password-reset` | POST | Request reset |
| `/reset-password` | POST | Reset password |
| `/list-sessions` | GET | List the user's sessions |
| `/revoke-session` | POST | Revoke one session by token |

## Server API

```typescript
import { auth } from "@/modules/auth/src/services/auth"
import { headers } from "next/headers"

const requestHeaders = await headers()

const session = await auth.api.getSession({ headers: requestHeaders })
const { user } = await auth.api.signUpEmail({ body: { email: "jane@example.com", password: "password123", name: "Jane" } })
const sessions = await auth.api.listSessions({ headers: requestHeaders })
await auth.api.revokeSession({ body: { token: "session_token" }, headers: requestHeaders })
await auth.api.updateUser({ body: { name: "New" }, headers: requestHeaders })
```

Endpoints that act on the signed-in user read the session from `headers`; pass the incoming request headers (`await headers()` in Next.js). Managing other users (create, ban, set role) comes from the admin plugin.

## Client API

```typescript
const { signIn, signUp, signOut, useSession } = authClient

await signUp.email({ email: "jane@example.com", password: "password123", name: "Jane" })
await signIn.email({ email: "jane@example.com", password: "password123" })
await signIn.social({ provider: "google" })
await signOut()

const { data: session, isPending } = useSession()
await authClient.updateUser({ name: "New" })
await authClient.changePassword({ currentPassword: "old-password", newPassword: "new-password" })
```

## Response Types

```typescript
interface Session {
  user: { id: string; email: string; name: string; emailVerified: boolean }
  session: { id: string; expiresAt: Date }
}
```

## Error Codes

| Code | Description |
|------|-------------|
| `USER_NOT_FOUND` | User doesn't exist |
| `INVALID_PASSWORD` | Wrong password |
| `INVALID_EMAIL_OR_PASSWORD` | Sign-in failed (email or password wrong) |
| `EMAIL_NOT_VERIFIED` | Not verified |
| `SESSION_EXPIRED` | Session expired |
| `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` | Email already registered (sign-up) |

Rate limiting answers with HTTP 429 (no error code).
