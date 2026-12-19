---
name: multi-session
description: Support multiple concurrent sessions per user
when-to-use: multiple devices, multi-session support, device management
keywords: multi-session, multiple sessions, device sessions, concurrent login
priority: low
requires: server-config.md, session.md
related: session.md, concepts/sessions.md
---

# Better Auth Multi-Session Plugin

## When to Use

- Several accounts signed in at once in the same browser (work and personal)
- Account switcher menus
- Shared devices where people alternate
- Per-account sign-out from a session list

## Why Multi-Session

| Single session | Multi-session |
|----------------|---------------|
| One account per browser | Several accounts per browser |
| Sign out to switch | Switch with one call |
| No list of signed-in accounts | Session list |
| Shared credentials | Account isolation |

The plugin keeps one session cookie per account; `setActive` picks which one is current. To list and revoke the sessions of a single user across devices, use `authClient.listSessions()` and `authClient.revokeSession({ token })` from the core client.

## Installation

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { multiSession } from "better-auth/plugins"

export const auth = betterAuth({
  plugins: [multiSession({ maximumSessions: 5 })]
})
```

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { multiSessionClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [multiSessionClient()]
})
```

## Usage

```typescript
// List the sessions signed in on this browser
const { data: sessions } = await authClient.multiSession.listDeviceSessions()
// [{ session: { token, userId, expiresAt, ... }, user: { id, name, email, ... } }]

// Switch to another signed-in account
await authClient.multiSession.setActive({ sessionToken: "session_token" })

// Sign one account out
await authClient.multiSession.revoke({ sessionToken: "session_token" })
```

## Configuration

```typescript
multiSession({
  maximumSessions: 5  // Default: 5; the only option
})
```

## Session UI Example

```typescript
import { useQuery } from "@tanstack/react-query"

function AccountSwitcher() {
  const { data: sessions = [] } = useQuery({
    queryKey: ["device-sessions"],
    queryFn: async () => (await authClient.multiSession.listDeviceSessions()).data ?? []
  })

  return (
    <ul>
      {sessions.map(({ session, user }) => (
        <li key={session.token}>
          {user.email}
          <button onClick={() => authClient.multiSession.setActive({ sessionToken: session.token })}>Switch</button>
          <button onClick={() => authClient.multiSession.revoke({ sessionToken: session.token })}>Sign out</button>
        </li>
      ))}
    </ul>
  )
}
```

The client has no `useListDeviceSessions` hook; wrap `listDeviceSessions` in your query library as shown.
