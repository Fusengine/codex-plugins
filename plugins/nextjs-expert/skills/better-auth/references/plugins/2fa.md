---
name: 2fa
description: Two-factor authentication with TOTP for enhanced security
when-to-use: securing accounts, compliance requirements, admin protection, financial apps
keywords: 2FA, TOTP, two-factor, otp, security, mfa, backup codes
priority: medium
requires: server-config.md
related: plugins/passkey.md, security.md
---

# Two-Factor Authentication Plugin

## When to Use

- Securing sensitive user accounts
- Compliance requirements (PCI, SOC2)
- Admin/elevated privilege protection
- Financial or healthcare applications

A TOTP code can be phished in real time; a passkey cannot (`plugins/passkey.md`).

## Server Configuration

```typescript
// lib/auth.ts
import { betterAuth } from "better-auth"
import { twoFactor } from "better-auth/plugins/two-factor"

export const auth = betterAuth({
  plugins: [
    twoFactor({
      issuer: "MyApp",
      totpOptions: {
        digits: 6,
        period: 30
      }
    })
  ]
})
```

## Client Configuration

```typescript
// lib/auth-client.ts
import { createAuthClient } from "better-auth/react"
import { twoFactorClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [
    twoFactorClient({
      // Called when a sign-in needs a second factor
      onTwoFactorRedirect({ twoFactorMethods }) {
        // twoFactorMethods is e.g. ["totp", "otp"]
        window.location.href = "/verify-2fa"
      }
    })
  ]
})
```

## Enable 2FA

```typescript
// Step 1: Generate TOTP secret
const { data } = await authClient.twoFactor.enable({
  password: "user-password",
  method: "totp"  // default; "otp" enables email/SMS codes (needs otpOptions.sendOTP)
})

// Since 1.7 the response is discriminated on `method` — narrow before reading fields
if (data?.method === "totp") {
  // data.totpURI - Use to generate QR code
  // data.backupCodes - Save these for recovery
}
```

## Verify TOTP

```typescript
// After scanning QR code
await authClient.twoFactor.verifyTotp({
  code: "123456",
  trustDevice: true // Optional: remember device
})
```

## Sign In with 2FA

```typescript
await authClient.signIn.email(
  { email: "user@example.com", password: "password" },
  {
    onSuccess(context) {
      // A 2FA-enabled user gets a challenge instead of a session
      if (context.data.twoFactorRedirect) {
        const methods = context.data.twoFactorMethods // e.g. ["totp", "otp"]
        router.push("/verify-2fa")
      }
    }
  }
)
```

`twoFactorRedirect` and `twoFactorMethods` are not in the inferred type of the sign-in response, so read them from `context.data` (or use `onTwoFactorRedirect` above). On the server, `auth.api.signInEmail` returns the same fields: test with `"twoFactorRedirect" in response`.

## Verify During Sign In

```typescript
await authClient.twoFactor.verifyTotp({
  code: "123456"
})
```

## Disable 2FA

```typescript
await authClient.twoFactor.disable({
  password: "user-password"
})
```

## Backup Codes

```typescript
// Generate new backup codes
const { data } = await authClient.twoFactor.generateBackupCodes({
  password: "user-password"
})

// Use backup code
await authClient.twoFactor.verifyBackupCode({
  code: "XXXXX-XXXXX"
})
```
