---
name: vercel-adapter
description: "@astrojs/vercel adapter — Serverless Functions, edge middleware, Image CDN, skew protection, ISR"
when-to-use: Deploying Astro to Vercel platform
keywords: Vercel, Serverless, Edge middleware, Image CDN, skew protection, isr
priority: high
---

# Vercel Adapter

## When to Use

- Deploying Astro to Vercel
- Need Vercel's Image CDN for automatic optimization
- Running the middleware as an edge function (`middlewareMode: 'edge'`)

## Install

```bash
npx astro add vercel
```

## astro.config.mjs

```js
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  output: 'server',
  adapter: vercel({
    imageService: true,       // Use Vercel Image CDN
    isr: true,                // Enable ISR
    skewProtection: true,     // Prevent asset mismatches on deploy
    // middlewareMode: 'edge', // Run middleware as an edge function (replaces edgeMiddleware)
  }),
});
```

## Image CDN

With `imageService: true`, `<Image />` and `<Picture />` use Vercel's Image CDN. No need for `sharp` locally — Vercel handles optimization.

## ISR (Incremental Static Regeneration)

ISR applies to on-demand rendered routes (`prerender = false`, or `output: 'server'`). Configure it on the adapter:

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  output: 'server',
  adapter: vercel({
    isr: {
      expiration: 60, // seconds
      bypassToken: process.env.ISR_BYPASS_TOKEN,
      exclude: ['/preview', /^\/api\/.+/], // routes that bypass the ISR cache
    },
  }),
});
```

## Serverless Functions and Edge Middleware

Every on-demand route runs in a Vercel Serverless Function (Node.js). There is no per-route runtime switch: `export const runtime = 'edge'` is a Next.js route option and has no effect in Astro. The only edge piece is the middleware, deployed as a separate edge function with `middlewareMode: 'edge'`:

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  output: 'server',
  adapter: vercel({
    middlewareMode: 'edge', // default is 'classic'
  }),
});
```

With `'edge'`, the middleware runs for every request to an on-demand route, including routes cached by `isr`; static assets and prerendered pages do not invoke it.

## Skew Protection

Prevents serving old JS bundles with new HTML after deployment. Enable in Vercel dashboard + adapter config:

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  output: 'server',
  adapter: vercel({ skewProtection: true }),
});
```

## Environment Variables

```bash
# .env.local
VERCEL_URL=          # Auto-set by Vercel
VERCEL_ENV=          # preview, production, development
```

## Deploy Command

```bash
npx vercel deploy
# Or push to git — auto-deploys on Vercel
```
