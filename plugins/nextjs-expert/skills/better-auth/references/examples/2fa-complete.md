---
name: 2fa-complete
description: Complete example of two-factor authentication setup
when-to-use: 2fa implementation, security, complete example
keywords: 2FA example, totp, complete, implementation
priority: medium
requires: basic-usage.md, plugins/2fa.md
related: plugins/2fa.md, plugins/passkey.md
---

# Better Auth 2FA Complete Example

## When to Use

- Implementing complete 2FA flow
- QR code setup + verification
- Backup codes handling
- Login with 2FA challenge

## Why This Example

| Flow | Coverage |
|------|----------|
| Enable 2FA | QR + backup codes |
| Verify setup | TOTP validation |
| Login with 2FA | Challenge handling |
| Disable 2FA | Clean removal |

## Server Setup

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { twoFactor } from "better-auth/plugins"
import { prisma } from "@/modules/cores/db/prisma"

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  plugins: [
    twoFactor({
      issuer: "MyApp",
      totpOptions: { digits: 6, period: 30 }
    })
  ]
})
```

## Client Setup

```typescript
// modules/auth/src/hooks/auth-client.ts
import { createAuthClient } from "better-auth/react"
import { twoFactorClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [twoFactorClient()]
})
```

## Enable 2FA Flow

```typescript
"use client"
import { useState } from "react"
import QRCode from "react-qr-code"
import { authClient } from "@/modules/auth/src/hooks/auth-client"

export function Enable2FA({ password }: { password: string }) {
  const [totpURI, setTotpURI] = useState("")
  const [backupCodes, setBackupCodes] = useState<string[]>([])

  async function enable() {
    const { data } = await authClient.twoFactor.enable({ password, method: "totp" })
    if (data?.method !== "totp") return  // 1.7+: discriminated response
    setTotpURI(data.totpURI)
    setBackupCodes(data.backupCodes)
  }

  async function verify(code: string) {
    await authClient.twoFactor.verifyTotp({ code })
  }

  return (
    <div>
      <button onClick={enable}>Enable 2FA</button>
      {totpURI && <QRCode value={totpURI} />}
      <input placeholder="Enter code from app" onChange={e => verify(e.target.value)} />
      {backupCodes.length > 0 && (
        <div>
          <h3>Backup Codes (save these!)</h3>
          {backupCodes.map(code => <code key={code}>{code}</code>)}
        </div>
      )}
    </div>
  )
}
```

## Login with 2FA

```typescript
"use client"
import { useState } from "react"
import { authClient } from "@/modules/auth/src/hooks/auth-client"

export function LoginWith2FA() {
  const [requires2FA, setRequires2FA] = useState(false)

  async function login(formData: FormData) {
    await authClient.signIn.email(
      { email: String(formData.get("email")), password: String(formData.get("password")) },
      {
        // twoFactorRedirect is not in the inferred type: read it from the response data
        onSuccess(context) {
          if (context.data.twoFactorRedirect) setRequires2FA(true)
        }
      }
    )
  }

  async function verify2FA(formData: FormData) {
    await authClient.twoFactor.verifyTotp({ code: String(formData.get("code")) })
  }

  if (requires2FA) {
    return (
      <form action={verify2FA}>
        <input name="code" placeholder="2FA Code" />
        <button type="submit">Verify</button>
      </form>
    )
  }

  return (
    <form action={login}>
      <input name="email" type="email" />
      <input name="password" type="password" />
      <button type="submit">Sign in</button>
    </form>
  )
}
```

## Disable 2FA

```typescript
await authClient.twoFactor.disable({ password: "current-password" })
```
