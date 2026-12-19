---
name: device-auth
description: Device-based authentication for IoT and mobile
when-to-use: iot devices, mobile apps, device authentication
keywords: device auth, IoT, mobile, device-based, authentication
priority: low
requires: server-config.md
related: plugins/overview.md
---

# Better Auth Device Authorization Plugin

## When to Use

- CLI tools requiring user login
- Smart TV applications
- IoT devices without keyboards
- Game console authentication

## Overview
OAuth 2.0 Device Authorization Grant for TV, CLI, and limited-input devices.

## Installation

```typescript
import { betterAuth } from "better-auth"
import { deviceAuthorization } from "better-auth/plugins"

export const auth = betterAuth({
  plugins: [
    deviceAuthorization({
      verificationUri: "/device",
      // Accept only the clients you registered; any other client_id is refused
      validateClient: (clientId) => clientId === "cli_app"
    })
  ]
})
```

```typescript
// Browser client that hosts the verification page
import { createAuthClient } from "better-auth/react"
import { deviceAuthorizationClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [deviceAuthorizationClient()]
})
```

Run the schema generation afterwards (`npx auth@latest generate`): the plugin stores device codes in a `deviceCode` table.

## Device Flow

### 1. Request Device Code

```bash
curl -X POST https://yourapp.com/api/auth/device/code \
  -H "Content-Type: application/json" \
  -d '{"client_id": "cli_app"}'
```

Response:
```json
{
  "device_code": "xxx",
  "user_code": "ABCD1234",
  "verification_uri": "https://yourapp.com/device",
  "verification_uri_complete": "https://yourapp.com/device?user_code=ABCD1234",
  "expires_in": 1800,
  "interval": 5
}
```

### 2. Display to User
Show user: "Go to yourapp.com/device and enter code: ABCD1234"

### 3. User Authorizes (Browser)
User visits URL, enters code, logs in, approves.

### 4. Device Polls for Token

```bash
curl -X POST https://yourapp.com/api/auth/device/token \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": "cli_app",
    "device_code": "xxx",
    "grant_type": "urn:ietf:params:oauth:grant-type:device_code"
  }'
```

Poll no faster than the returned `interval`. While the user has not approved yet the endpoint answers with an OAuth error (`authorization_pending`, `slow_down`, `access_denied`, `expired_token`).

## Verification Page

The user must be signed in. This page is part of the security boundary: anyone can start a device flow and send the victim a code ("enter this code to see your invoice"). If the page approves as soon as the code is typed, the victim hands the attacker a session. So the page looks the code up first, shows who is asking and what for, and approves only after a second, deliberate click:

```typescript
// app/device/page.tsx
"use client"
import { useState } from "react"
import { authClient } from "@/modules/auth/src/hooks/auth-client"

// Client ids you accept in validateClient, with the names your users recognise.
// client_id is whatever the device sent: never show it as if it were a verified name.
const knownClients = new Map([["cli_app", "Acme CLI"]])

type DeviceRequest = { client_id: string; scope?: string }

export default function DevicePage() {
  const [userCode, setUserCode] = useState("")
  const [request, setRequest] = useState<DeviceRequest | null>(null)
  const [message, setMessage] = useState("")

  // Step 1: look the code up (GET /device?user_code=...). The code is claimed by this session.
  async function lookup() {
    const { data, error } = await authClient.device({ query: { user_code: userCode } })
    if (error || !data?.client_id) return setMessage("This code is invalid or has expired.")
    setRequest({ client_id: data.client_id, scope: data.scope })
  }

  // Step 2: an explicit decision
  async function decide(approve: boolean) {
    const { error } = approve
      ? await authClient.device.approve({ userCode })
      : await authClient.device.deny({ userCode })
    setMessage(error ? "Something went wrong." : approve ? "Device approved." : "Device denied.")
    setRequest(null)
  }

  const clientName = request ? knownClients.get(request.client_id) : undefined

  if (!request) {
    return (
      <form action={lookup}>
        <input value={userCode} onChange={(e) => setUserCode(e.target.value)} placeholder="Enter code" />
        <button type="submit">Continue</button>
        {message && <p>{message}</p>}
      </form>
    )
  }

  return (
    <div>
      <h2>Authorize a device</h2>
      <p>Application: {clientName ?? `Unrecognised application (${request.client_id})`}</p>
      <p>It asks for: {request.scope || "no specific permission"}</p>
      <p>Approve only if you started this on a device you hold right now, and the code shown there is {userCode}. Never approve a code someone sent you in a message.</p>
      <button onClick={() => decide(true)} disabled={!clientName}>Approve</button>
      <button onClick={() => decide(false)}>Deny</button>
    </div>
  )
}
```

`/device` is rate limited (5 requests over the device-code lifetime), and `validateClient` (Configuration below) rejects client ids you did not register. Serve this page over HTTPS only.

## Configuration

```typescript
deviceAuthorization({
  expiresIn: "10m",         // Device code lifetime (default "30m")
  interval: "5s",           // Minimum polling interval (default "5s")
  userCodeLength: 8,        // Characters in the user code (default 8)
  deviceCodeLength: 40,     // Characters in the device code (default 40)
  verificationUri: "/device",
  validateClient: (clientId) => clientId === "cli_app"  // Only known clients
})
```

Durations are time strings (`"30m"`, `"5s"`, `"1h"`), not numbers.

## Use Cases
- CLI tools
- Smart TVs
- IoT devices
- Game consoles
