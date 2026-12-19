---
name: nextjs-16
description: Use when building Next.js 16 apps — Turbopack, App Router, Cache Components, proxy.ts, v15 migration. Not for stack scaffolding (nextjs-stack) or React SPA (react-expert).
---

<objective>
Covers Next.js 16 core framework mechanics (current stable: 16.5): Turbopack (default bundler; Webpack remains available via the `--webpack` opt-out flag), the App Router (nested layouts, parallel/intercepting routes, file conventions like page.tsx/layout.tsx/loading.tsx/error.tsx/not-found.tsx), Cache Components (`use cache`, `cacheTag()`, `cacheLife()`, `revalidateTag()`), `proxy.ts` (full Node.js runtime, replaces Edge middleware), and React 19 integration (View Transitions, new hooks).

Documents the critical v15→v16 breaking changes: proxy.ts replacing middleware.ts, Turbopack as the default for `next dev`/`next build`, `cacheComponents` replacing the removed `experimental.ppr` flag, React 19 for the App Router (built-in canary), and async `params`/`searchParams`. This skill covers core framework APIs only — for assembling a full production stack (Prisma, Better Auth, shadcn/ui, Zustand together) use nextjs-stack instead; for a pure React SPA without `next.config.*` use the react-expert skills instead.
</objective>

# Next.js 16 Expert

Production-ready React framework with Server Components, streaming, and Turbopack.

## Agent Workflow (mandatory)

Before any implementation, spawn 2 agents in parallel, one `spawn_agent` call each with a `task_name`, plus one MCP tool call:

1. **explore-codebase** - Analyze existing routes, components, and patterns
2. **research-expert** - Verify latest Next.js 16 docs via Context7/Exa
3. **mcp__context7__query-docs** - Check breaking changes v15→v16

After implementation, run **sniper** for validation.

## Versions

Pinned versions:

```yaml
nextjs: 16
react: 19
```

---

## Overview

### When to Use

- Building new React applications with server-first architecture
- Need Server Components for optimal performance and SEO
- Implementing streaming and progressive rendering
- Migrating from Next.js 14/15 to version 16
- Using proxy.ts for optimistic checks, redirects and headers (replaces middleware; not an authorization boundary)
- Leveraging Turbopack for faster development builds

### Why Next.js 16

| Feature | Benefit |
|---------|---------|
| Turbopack default | 2-5x faster builds, 10x faster HMR; Webpack only via `--webpack` opt-out |
| Cache Components | Explicit caching with `use cache` directive |
| proxy.ts | Full Node.js runtime, replaces Edge middleware |
| React Compiler | Automatic memoization, no manual useMemo/useCallback |
| React 19 | View Transitions, useEffectEvent, Activity component |
| App Router | Nested layouts, parallel routes, intercepting routes |

---

## Breaking Changes from v15

### Critical Migration Points

1. **proxy.ts replaces middleware.ts** - Full Node.js runtime, not Edge
2. **Turbopack by default** - `next dev`/`next build` use Turbopack; a custom `webpack` config fails the build unless you migrate it or opt out with `--webpack`
3. **`cacheComponents` + `use cache`** - Replaces `experimental.ppr` / `experimental_ppr` (removed); PPR is the default behavior under `cacheComponents`
4. **React 19 for the App Router** - The App Router runs on the React canary built into Next.js (all stable React 19 changes); still declare `react` and `react-dom` (`^19.0.0`) in package.json. The `next` peer range also accepts `^18.2.0`, used by the Pages Router only
5. **Async params/searchParams** - Must await dynamic route params

### Cache Components: the recommended model (16.4+)

Since 16.4 Cache Components is recommended for **every** Next.js app, `create-next-app` enables it by default, and it becomes the default in Next.js 17. Data fetching is dynamic by default; opt in to caching per component/function with `'use cache'`. Use the two-flag setup (`cacheComponents: true` + `partialPrefetching: true`, set `partialPrefetching` explicitly) for new code and when touching caching/data fetching; see [cache-components.md](references/cache-components.md). Existing apps: `npx next@canary upgrade --agent=latest` (see [upgrade.md](references/upgrade.md)).

**Patched minimum (security).** Run Next.js 16.5.2 or later (15.5.31 or later on the 15.x line); the December 2026 release (https://nextjs.org/blog/december-2026-security-release) fixed eight advisories that 16.4.5 does not cover. Advisory list, the `distDir` and streaming `HEAD` mitigations, and the November 2026 Cache Components history: [upgrade.md](references/upgrade.md) (Security: patched minimum). Before installing or deploying, check https://github.com/vercel/next.js/security/advisories for anything newer.

### New in 16.1 – 16.5 (see [upgrade.md](references/upgrade.md))

- **16.1** - Turbopack filesystem cache on by default for `next dev`; `next dev --inspect`
- **16.2** - `transitionTypes` prop on `<Link>`, `next start --inspect`, Adapters API stable
- **16.3** - `catchError` + `retry()` error recovery (stable), `next/root-params`, `import.meta.glob`, Turbopack build cache on by default, opt-in Instant Navigations (`partialPrefetching` with `cacheComponents`)
- **16.4** - Cache Components recommended for all apps (on by default in `create-next-app`, default in Next.js 17); `ensureStatic` route segment config; `navigation()` / `prefetch()` from `next/cache`; `next upgrade --agent` + `experimental.agentUpgrade`; React 19.3 (stable View Transitions, Fragment Refs, `browser()`); lazy server HMR, smaller Turbopack disk cache and production bundles
- **16.5** (2026-12-02, [blog](https://nextjs.org/blog/next-16-5)) - faster Turbopack builds (cold compile ~4.2x faster, 38% less peak memory in Vercel's benchmark); `'use cache: remote'` entries reused across deployments when code, dependencies and the env vars read are unchanged (not with dynamic `process.env` access or webpack builds); `next build --analyze` bundle report from the production build; Turbopack disk-cache garbage collection on by default (`experimental.turbopackGc`); `<Link prefetch="navigation">` per-link prefetch of content deferred by `navigation()` (see [navigation.md](references/navigation.md)); `next upgrade --ci` scheduled agent upgrades on GitHub Actions; experimental: `experimental.requestInsights`, `experimental.imgOptSafeMode`, Go Route Handlers (`experimental.goRoutes`)

---

## SOLID Architecture

### Module-Based Structure

Pages are thin entry points importing from feature modules:

- `app/page.tsx` → imports from `modules/public/home/`
- `app/dashboard/page.tsx` → imports from `modules/auth/dashboard/`
- `modules/cores/` → Shared services, utilities, configurations

### File Conventions

- **page.tsx** - Route UI component
- **layout.tsx** - Shared UI wrapper
- **loading.tsx** - Suspense loading state
- **error.tsx** - Error boundary
- **not-found.tsx** - 404 handling

---

## Core Concepts

### Server Components (Default)

All components are Server Components by default. Use `'use client'` directive only when needed for interactivity, hooks, or browser APIs.

### Caching Strategy

- **Default** - With `cacheComponents` on (recommended, 16.4+) data fetching is dynamic; wrap uncached runtime access in `<Suspense>` and cache explicitly
- **`use cache`** - Mark async functions for caching
- **`cacheTag()`** - Tag cached data for targeted revalidation
- **`cacheLife()`** - Control cache duration (stale, revalidate, expire)
- **`revalidateTag()`** - Invalidate cached data on-demand

### Data Fetching

Server Components fetch data directly. Use `fetch()` with native caching or database queries. No need for `getServerSideProps` or `getStaticProps`.

---

## Reference Guide

| Need | Reference |
|------|-----------|
| Initial setup | [installation.md](references/installation.md), [project-structure.md](references/project-structure.md) |
| Migration v15→v16 | [upgrade.md](references/upgrade.md), [middleware-migration.md](references/middleware-migration.md) |
| Routing | [app-router.md](references/app-router.md), [routing-advanced.md](references/routing-advanced.md) |
| Caching | [caching.md](references/caching.md), [cache-components.md](references/cache-components.md) |
| Server Components | [server-components.md](references/server-components.md), [directives.md](references/directives.md) |
| React 19 features | [react-19.md](references/react-19.md), [react-compiler.md](references/react-compiler.md) |
| Proxy (redirects, headers, optimistic checks), CSP | [proxy.md](references/proxy.md), [security.md](references/security.md) |
| Security advisories, patched minimum | [upgrade.md](references/upgrade.md) |
| SEO/Metadata | [metadata.md](references/metadata.md), [metadata-files.md](references/metadata-files.md) |
| Forms/Actions | [forms.md](references/forms.md), [data-fetching.md](references/data-fetching.md) |
| Deployment | [deployment.md](references/deployment.md), [environment.md](references/environment.md) |

---

## Best Practices

1. **Server Components first** - Only add `'use client'` when necessary
2. **Colocate data fetching** - Fetch data where it's used
3. **Streaming with Suspense** - Wrap slow components in Suspense
4. **proxy.ts over middleware** - Full Node.js runtime for optimistic checks, redirects and headers; never the only authorization check, enforce it in Server Components, Server Actions, Route Handlers or a data access layer ([proxy.md](references/proxy.md))
5. **Cache explicitly** - Use `use cache` for expensive operations
6. **Parallel routes** - Load independent UI sections simultaneously

---

## Performance

### Build Optimization

- **Turbopack** - Incremental compilation, instant HMR
- **React Compiler** - Automatic memoization
- **Tree shaking** - Unused code elimination
- **Code splitting** - Automatic route-based splitting

### Runtime Optimization

- **Streaming** - Progressive HTML rendering
- **Partial hydration** - Only hydrate interactive components
- **Image optimization** - Automatic WebP/AVIF conversion
- **Font optimization** - Zero layout shift with next/font
