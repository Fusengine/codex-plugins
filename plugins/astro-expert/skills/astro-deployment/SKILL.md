---
name: astro-deployment
description: Use when deploying an Astro 7 app to Cloudflare, Vercel, Netlify, or Node.js — adapter setup, ISR patterns, edge middleware.
---

<objective>
Configures Astro 7 deployment across the four major adapters: `@astrojs/cloudflare` v15 (Workers runtime, `cloudflare.config.ts` + the `cf` CLI instead of Wrangler, D1/KV/R2 bindings via `cloudflare:workers`, `astro dev` on workerd through the Cloudflare Vite plugin; v14 for projects that stay on Wrangler), `@astrojs/vercel` v12 (Serverless/Edge, built-in Image CDN, skew protection), `@astrojs/netlify` v8 (Deno-based Edge Functions), and `@astrojs/node` v11 (standalone server, portable builds from 11.2).

Also covers output-mode selection (`static`/`server`, per-page `prerender`), Astro 7's stable route caching (`cache` provider + `routeRules`, experimental CDN providers per adapter) alongside platform ISR (Vercel `isr`, Cloudflare KV, `stale-while-revalidate` headers), and edge middleware for auth/redirects/A-B testing. Does not cover Astro DB setup itself (astro-db) or Islands hydration directives (astro-islands) beyond what's needed to pick a server adapter.
</objective>

# Astro Deployment

Production deployment for Astro 7 across all major platforms — Cloudflare, Vercel, Netlify, and Node.js.

## Agent Workflow (mandatory)

Before any implementation, spawn 2 agents in parallel, one `spawn_agent` call each, plus one MCP tool call:

1. **explore-codebase** - Analyze astro.config.mjs, output mode, and existing adapter
2. **research-expert** - Verify adapter docs via Context7/Exa for target platform
3. **mcp__context7__query-docs** - Check Astro 7 adapter compatibility and breaking changes

After implementation, run **sniper** for validation.

---

## Overview

### When to Use

- Deploying Astro to Cloudflare Workers with D1/KV/R2 bindings
- Configuring Vercel Serverless Functions (and optional edge middleware) with image CDN
- Setting up Netlify Edge Functions
- Running Astro as standalone Node.js server
- Implementing ISR (Incremental Static Regeneration) patterns
- Configuring edge middleware for auth/redirects

### Adapter Matrix

| Platform | Package | Runtime | Notes |
|----------|---------|---------|-------|
| Cloudflare | `@astrojs/cloudflare` v15 (peers `astro ^7.5.0`); v14 (peers `astro ^7.4.0`) while a project stays on Wrangler | workerd | v15 uses `cloudflare.config.ts` + `cf` (no Wrangler); `astro dev` runs on workerd since Astro 6 (v13) |
| Vercel | `@astrojs/vercel` v12 | Node (Serverless Functions) | Image CDN built-in; Node 26 is the default function runtime since v12; only the middleware can run at the edge (`middlewareMode: 'edge'`) |
| Netlify | `@astrojs/netlify` v8 | Edge | Deno-based edge functions |
| Node.js | `@astrojs/node` v11 (11.2+ needs Astro 7.5+) | Node | Standalone server mode; 11.2 adds portable `dist/` builds |

---

## Core Concepts

### Output Modes

- `output: 'static'` — Full SSG, no adapter needed
- `output: 'server'` — Full SSR, adapter required
- Per-page: Mix with `export const prerender = true/false`

### Cloudflare Astro

Since Astro 6, `astro dev` and `astro preview` run on workerd via the Cloudflare Vite plugin — same runtime as production, so D1, KV, R2 bindings work locally without `platformProxy` (no longer a documented adapter option). Access bindings with `import { env } from 'cloudflare:workers'` (`Astro.locals.runtime` was removed). Use `@astrojs/cloudflare` v15 on Astro 7.5+ (v15 peers `astro ^7.5.0`; v14 is the Wrangler-based line and peers `astro ^7.4.0`; v13 peers `astro ^6`) with Node.js 22.23.4+ (the Astro 7 floor since 7.4.2). v15 replaces Wrangler: configure the Worker in `cloudflare.config.ts` (imports from `cf/config`) and develop/build/deploy with `cf` — see [cloudflare-adapter.md](references/cloudflare-adapter.md) for the v14 to v15 migration.

### ISR Pattern

Astro 7 ships stable route caching: set a `cache.provider` (`memoryCache()`, or the experimental `cacheVercel()` / `cacheNetlify()` / `cacheCloudflare()` CDN providers) and call `Astro.cache.set({ maxAge, swr, tags })` or declare `routeRules`. Platform alternatives remain: Vercel `isr`, Cloudflare KV as cache layer, or `Cache-Control` with `stale-while-revalidate`.

### Skew Protection

On Vercel, enable skew protection to prevent asset mismatches between old client and new server during deployments.

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Cloudflare** | [cloudflare-adapter.md](references/cloudflare-adapter.md) | Workers, D1, KV, R2, `cf` CLI, v14 to v15 migration |
| **Vercel** | [vercel-adapter.md](references/vercel-adapter.md) | Serverless, edge middleware, Image CDN, ISR |
| **Netlify** | [netlify-adapter.md](references/netlify-adapter.md) | Edge Functions, forms |
| **Node.js** | [node-adapter.md](references/node-adapter.md) | Standalone, Express integration |
| **ISR Patterns** | [isr-patterns.md](references/isr-patterns.md) | Cache strategies, revalidation |
| **Edge Middleware** | [edge-middleware.md](references/edge-middleware.md) | Auth, redirects, A/B testing |

### Templates

| Template | When to Use |
|----------|-------------|
| [cloudflare-setup.md](references/templates/cloudflare-setup.md) | Full Cloudflare config with bindings |
| [vercel-setup.md](references/templates/vercel-setup.md) | Vercel config with edge middleware/Image CDN |

---

## Best Practices

1. **Match adapter to platform early** - Switching adapters mid-project is painful
2. **Cloudflare: use v15 for Astro 7.5+** - v14 is the Wrangler-based line, v13 targets Astro 6; workerd local dev since v13
3. **Node.js 22.23.4+ for Astro 7** - `engines.node >=22.23.4` (current `astro@7.5.1`); Node 18/20 unsupported
4. **Patched minimum** - run `astro` 7.4.14 or later (three medium advisories fixed on 2026-12-02: GHSA-c335-jqf9-8wmc, GHSA-3285-4h5r-3q5x, GHSA-r7x2-725f-h4m9); the latest 7.5.1 includes them. With `@astrojs/node`, `astro` 7.4.7+ is required for GHSA-r3h5-4585-7x3w (the fix ships in `astro`, not in the adapter)
5. **Per-page prerender** - Mix static and SSR for optimal performance
6. **Test bindings locally** - `astro dev` on workerd exposes local D1/KV/R2 (no `platformProxy` needed)
