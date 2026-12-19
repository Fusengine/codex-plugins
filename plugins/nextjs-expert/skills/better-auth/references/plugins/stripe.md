---
name: stripe
description: Stripe integration for payments and subscriptions
when-to-use: stripe payments, subscriptions, billing integration
keywords: Stripe, payments, subscriptions, billing, integration
priority: low
requires: server-config.md
related: plugins/overview.md
---

# Better Auth Stripe Plugin

## When to Use

- SaaS subscription billing
- One-time payment flows
- User-linked Stripe customers
- Subscription management portals

## Overview
Integrate Stripe for customers and subscriptions. The plugin ships as its own package, `@better-auth/stripe`, with a `/client` entry point (`stripe` and `stripeClient` are not exported by `better-auth/plugins` and `better-auth/client/plugins`). It also needs the official `stripe` SDK.

## Installation

```bash
bun add @better-auth/stripe stripe
```

```typescript
import { betterAuth } from "better-auth"
import { stripe } from "@better-auth/stripe"
import Stripe from "stripe"

const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY!)

export const auth = betterAuth({
  plugins: [
    stripe({
      stripeClient,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
      createCustomerOnSignUp: true,  // Auto-create a Stripe customer for each user
      subscription: {
        enabled: true,
        plans: [
          { name: "pro", priceId: "price_xxx", annualDiscountPriceId: "price_yyy" }
        ]
      }
    })
  ]
})
```

Run `npx auth@latest generate` afterwards to add the subscription table and the `stripeCustomerId` column.

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { stripeClient } from "@better-auth/stripe/client"

export const authClient = createAuthClient({
  plugins: [stripeClient({ subscription: true })]
})
```

## Create Checkout Session

```typescript
// Redirects to Stripe Checkout (use disableRedirect: true to get the url instead)
await authClient.subscription.upgrade({
  plan: "pro",
  annual: false,
  successUrl: "/success",
  cancelUrl: "/cancel"
})
```

## Manage Subscription

```typescript
// List the user's subscriptions
const { data: subscriptions } = await authClient.subscription.list()

// Cancel (opens the Stripe billing portal cancellation flow)
await authClient.subscription.cancel({ returnUrl: "/settings" })

// Undo a scheduled cancellation
await authClient.subscription.restore()

// Open the Stripe billing portal
await authClient.subscription.billingPortal({ returnUrl: "/settings" })
```

## Webhook Handler

The plugin serves the webhook itself at `POST /api/auth/stripe/webhook` through the Better Auth route handler, so no custom route is needed. In Stripe, point the webhook endpoint at `https://yourapp.com/api/auth/stripe/webhook` and use its signing secret as `stripeWebhookSecret`.

Handle extra Stripe events with the `onEvent` option:

```typescript
stripe({
  stripeClient,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  onEvent: async (event) => {
    if (event.type === "invoice.payment_failed") {
      // notify the customer
    }
  }
})
```

## Configuration

```typescript
stripe({
  stripeClient,
  stripeWebhookSecret: "whsec_...",
  createCustomerOnSignUp: true,
  getCustomerCreateParams: async (user) => ({ metadata: { appUserId: user.id } }),
  subscription: { enabled: true, plans: [/* ... */] }
})
```

## Environment Variables

```bash
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```
