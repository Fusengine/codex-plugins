---
name: browser-extension
description: Implement Better Auth in browser extensions
when-to-use: browser extension, chrome extension, extension auth
keywords: browser extension, chrome extension, extension authentication
priority: low
requires: client.md
related: integrations/other-frameworks.md
---

# Better Auth Browser Extension Guide

## When to Use

- Building Chrome/Firefox extensions
- Extension-to-webapp authentication
- Shared auth across extension/web

## Why Extension Auth

| Separate auth | Shared auth |
|---------------|-------------|
| Duplicate login | Single session |
| Sync complexity | Automatic sync |
| Extension-only data | Unified user |
| No web features | Full webapp access |

The extension talks to your existing Better Auth backend; Better Auth does not run inside the extension.

## Manifest

```json
{
  "manifest_version": 3,
  "permissions": ["storage"],
  "host_permissions": ["https://yourapp.com/*"]
}
```

## Server: Trust the Extension

Add the extension origin to `trustedOrigins` on the backend (the id is on `chrome://extensions`). Wildcards such as `chrome-extension://*` trust every extension: use them only for development.

```typescript
import { betterAuth } from "better-auth"

export const auth = betterAuth({
  trustedOrigins: ["chrome-extension://YOUR_EXTENSION_ID"]
})
```

## Auth Client

```typescript
// src/auth/auth-client.ts
import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
  baseURL: "https://yourapp.com"  // Your Better Auth backend
})
```

## Session in a Popup

```tsx
// src/popup.tsx
import { authClient } from "./auth/auth-client"

export default function IndexPopup() {
  const { data, isPending, error } = authClient.useSession()

  if (isPending) return <>Loading...</>
  if (error) return <>Error: {error.message}</>
  if (data) return <>Signed in as {data.user.name}</>
  return <>Signed out</>
}
```

## Sign In - Popup

Send the user to a sign-in page of your web app, then read the session from the extension:

```typescript
async function signIn() {
  chrome.windows.create({
    url: "https://yourapp.com/auth/extension",
    type: "popup",
    width: 500, height: 600
  })
}
```

## Token for Background Scripts

Service workers and content scripts cannot rely on the cookie jar of the web app. Enable the bearer plugin on the server with `requireSignature: true` (`plugins/bearer.md`), keep the `set-auth-token` response header from sign-in, and send it as a Bearer token.

Keep the token in the service worker only. `chrome.storage.session` is held in memory (cleared when the browser restarts, so the user signs in again) and is not exposed to content scripts by default, so the token never reaches a web page. Do not put it in `localStorage` or hand it to content scripts.

```typescript
// background.ts (service worker)
import { createAuthClient } from "better-auth/react"

const APP_ORIGIN = "https://yourapp.com"

// Keep the token out of content scripts (the default for storage.session)
void chrome.storage.session.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" })

const authClient = createAuthClient({
  baseURL: APP_ORIGIN,
  fetchOptions: {
    onSuccess: async (ctx) => {
      const token = ctx.response.headers.get("set-auth-token")
      if (token) await chrome.storage.session.set({ authToken: token })
    }
  }
})

/** Calls your own API only: any other origin is refused, so the token cannot be sent elsewhere. */
async function fetchWithAuth(path: string, init: RequestInit = {}) {
  const url = new URL(path, APP_ORIGIN)
  if (url.origin !== APP_ORIGIN) throw new Error("Refusing to send the token to another origin")
  const { authToken } = await chrome.storage.session.get("authToken")
  return fetch(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${authToken}` } })
}

// Content scripts run inside web pages and must never receive the token.
// They ask the service worker to make the call and get back only the result.
chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  // Only this extension's own scripts, and only a relative path on your API
  if (sender.id !== chrome.runtime.id || msg.type !== "API_CALL" || typeof msg.path !== "string") return
  fetchWithAuth(msg.path)
    .then((res) => res.json())
    .then((data) => respond({ data }))
    .catch(() => respond({ error: "Request failed" }))
  return true
})
```
