---
name: captcha
description: CAPTCHA protection for signup and login
when-to-use: bot protection, signup security, login protection
keywords: captcha, bot protection, recaptcha, form protection
priority: low
requires: server-config.md
related: security.md, rate-limiting.md
---

# Better Auth Captcha Plugin

## When to Use

- Protecting signup from bot abuse
- Preventing credential stuffing
- Reducing spam registrations
- Compliance with anti-bot policies

## Overview
The plugin is server-only: it checks the `x-captcha-response` request header on the protected endpoints and rejects the request with a 400 when it is missing or fails verification. There is no client plugin; the client sends the token as a header.

## Supported Providers

| `provider` value | Service |
|------------------|---------|
| `"google-recaptcha"` | Google reCAPTCHA v2 / v3 |
| `"cloudflare-turnstile"` | Cloudflare Turnstile |
| `"hcaptcha"` | hCaptcha |
| `"captchafox"` | CaptchaFox |
| `"vercel-botid"` | Vercel BotID (no `secretKey`, uses `checkBotId`) |

## Installation

```typescript
import { betterAuth } from "better-auth"
import { captcha } from "better-auth/plugins"

export const auth = betterAuth({
  plugins: [
    captcha({
      provider: "google-recaptcha",
      secretKey: process.env.RECAPTCHA_SECRET_KEY!,
      minScore: 0.5  // reCAPTCHA v3 only
    })
  ]
})
```

## Client Usage

Pass the widget token in the `x-captcha-response` header of each protected call:

```typescript
await authClient.signUp.email(
  { email: "user@example.com", password: "password", name: "Jane" },
  { headers: { "x-captcha-response": token } }  // from grecaptcha, Turnstile or hCaptcha
)
```

Or set it once for every request:

```typescript
createAuthClient({
  fetchOptions: {
    headers: { "x-captcha-response": token }
  }
})
```

## Turnstile (Cloudflare)

```typescript
captcha({
  provider: "cloudflare-turnstile",
  secretKey: process.env.TURNSTILE_SECRET_KEY!
})
```

## hCaptcha

```typescript
captcha({
  provider: "hcaptcha",
  secretKey: process.env.HCAPTCHA_SECRET_KEY!
})
```

## Configuration

```typescript
captcha({
  provider: "google-recaptcha",
  secretKey: "...",
  // Default: ["/sign-up/email", "/sign-in/email", "/request-password-reset"].
  // Setting `endpoints` replaces the whole list: leave out a route and it is no longer protected.
  endpoints: ["/sign-up/email", "/sign-in/email", "/request-password-reset"],
  minScore: 0.5,                       // reCAPTCHA v3 only
  allowedHostnames: ["app.example.com"]  // reCAPTCHA and Turnstile only
})
```
