---
name: polar
description: Polar integration for subscriptions and monetization
when-to-use: polar subscriptions, monetization, recurring payments
keywords: Polar, subscriptions, monetization, payments
priority: low
requires: server-config.md
related: plugins/stripe.md
---

# Better Auth Polar Plugin

## When to Use

- Open source monetization
- Developer-focused subscriptions
- GitHub sponsor alternative
- Community-supported products

## Why Polar

| Stripe | Polar |
|--------|-------|
| General payments | Open source focus |
| Complex setup | OSS-optimized |
| Generic billing | Developer experience |
| Manual integration | Built-in user sync |

Requires Better Auth 1.7+ and Node.js 24+ (`@polar-sh/better-auth` 3.x).

## Installation

```bash
bun add better-auth zod @polar-sh/better-auth @polar-sh/sdk
```

The npm package is `@polar-sh/better-auth` (maintained by Polar). There is no `@better-auth/polar` package. Create an Organization Access Token in Polar (Settings, Access Tokens) and keep it server-side.

```bash
# .env
POLAR_ACCESS_TOKEN=...
POLAR_WEBHOOK_SECRET=...
```

## Server Setup

```typescript
import { betterAuth } from "better-auth"
import { polar, checkout, portal, webhooks } from "@polar-sh/better-auth"
import { createPolarCore } from "@polar-sh/sdk/2026-10"

export const polarClient = createPolarCore({
  accessToken: process.env.POLAR_ACCESS_TOKEN!,
  environment: "sandbox" // omit for production; tokens are separate per environment
})

export const auth = betterAuth({
  plugins: [
    polar({
      client: polarClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          products: [{ productId: "123-456-789", slug: "pro" }],
          successUrl: "/success?checkout_id={CHECKOUT_ID}",
          authenticatedUsersOnly: true
        }),
        portal(),
        webhooks({
          secret: process.env.POLAR_WEBHOOK_SECRET!,
          onOrderPaid: async (payload) => {},
          onCustomerStateChanged: async (payload) => {}
        })
      ]
    })
  ]
})
```

`client` and `use` (at least one plugin) are required. Payloads use the SDK's snake_case field names.

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { polarClient } from "@polar-sh/better-auth/client"

export const authClient = createAuthClient({
  plugins: [polarClient()]
})
```

Add `organizationClient()` to `plugins` only if the server uses Better Auth's organization plugin.

## Create Checkout

```typescript
// Redirects to the Polar checkout; pass product IDs or a configured slug
await authClient.checkout({ slug: "pro" })
// await authClient.checkout({ products: ["<polar-product-id>"], reference_id: organizationId })
```

## Customer Portal and State

```typescript
await authClient.customer.portal() // redirects to the Polar Customer Portal

const { data: customerState } = await authClient.customer.state()
// active subscriptions, granted benefits, meters

const { data: subscriptions } = await authClient.customer.subscriptions.list({
  query: { page: 1, limit: 10, active: true }
})
```

The user needs a Polar customer: keep `createCustomerOnSignUp: true`.

## Webhooks

The `webhooks` plugin serves `/polar/webhooks` under the Better Auth base path (`/api/auth/polar/webhooks` by default). Register that URL in Polar. The existing `app/api/auth/[...all]/route.ts` handler already serves it, so no extra route file is needed. Signatures are verified: an invalid signature returns 403, and a throwing handler fails the request so Polar retries.

Source: https://polar.sh/docs/integrate/sdk/adapters/better-auth (read 2026-12-12).
