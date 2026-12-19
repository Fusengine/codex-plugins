---
name: upgrade
description: Upgrading to Next.js 16 with breaking changes and codemods
when-to-use: migrating from v14/v15, handling breaking changes
keywords: upgrade, migration, codemod, breaking changes
priority: high
requires: installation.md
related: middleware-migration.md
---

# Upgrade to Next.js 16

## When to Use

- Migrating from v14/v15
- middleware.ts deprecation
- Async APIs changes
- Turbopack migration

## Why Upgrade

| Change | Benefit |
|--------|---------|
| Turbopack | 2-5x faster builds |
| proxy.ts | Node.js runtime |
| Cache Components | Explicit caching |
| React Compiler | Auto-memoization |

## Automatic Upgrade
```bash
bunx @next/codemod@canary upgrade latest
```

## Agent-Guided Upgrade (16.4, experimental)
```bash
npx next@canary upgrade --agent=latest          # policies: security (default) | latest | experimental-future
npx next@canary upgrade apps/web --agent=latest # from a workspace root, pass the app dir
```
Picks the target release and prepares migration guides, codemods and verification steps for the coding agent. `next@canary` runs the newest upgrade tooling even on older apps. Cannot be combined with `--revision`; without `--agent`, `next upgrade` runs the interactive codemod flow. Reminders during `next dev`/`next build`: `experimental: { agentUpgrade: 'security' | 'latest' | false }` (default `'security'`). Cache Components / Partial Prefetching adoption Skills: https://nextjs.org/docs/app/guides/ai-agents

## Scheduled Upgrades in CI (16.5)
```bash
npx next@canary upgrade --ci            # prompts for policy: security | latest
npx next@canary upgrade --ci security   # security advisories only
```
Opens a pull request that adds a GitHub Actions workflow and helps store the agent credentials (Codex or Claude Code) as repository secrets; the workflow then checks daily for a release matching the policy and opens an upgrade pull request for review. Cannot be combined with `--agent` or `--revision`. Docs: https://nextjs.org/docs/app/api-reference/cli/next (`next upgrade options`) and https://nextjs.org/docs/app/guides/upgrading/agent-upgrade

## Manual Upgrade
```bash
bun add next@latest react@latest react-dom@latest
```

## Breaking Changes

### middleware.ts → proxy.ts
```bash
bunx @next/codemod middleware-to-proxy .
```
- Rename `middleware.ts` → `proxy.ts`
- Rename `middleware()` → `proxy()`

### Async APIs
```typescript
// Before (v15)
const cookieStore = cookies()
const headersList = headers()
const { slug } = params

// After (v16)
const cookieStore = await cookies()
const headersList = await headers()
const { slug } = await params
```

### Turbopack Default
- Turbopack is now the default bundler for `next dev` and `next build`
- Remove `--turbo` / `--turbopack` flags from scripts
- Migrate webpack config to `turbopack: {}` — a custom `webpack` config makes `next build` fail
- Webpack is still available as an opt-out: `next build --webpack`

### Removed Features
- `next lint` command removed → use `eslint .`
- AMP support removed
- `@next/font` removed → use `next/font`

## Codemods Available
```bash
# All codemods
bunx @next/codemod@canary upgrade latest

# Specific codemods
bunx @next/codemod middleware-to-proxy .
bunx @next/codemod next-async-request-api .
bunx @next/codemod remove-experimental-ppr .
```

## Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | 20.9+ |
| TypeScript | 5.1.0+ |
| React | 19.0+ |

## Verify Upgrade
```bash
bun dev
# Check for deprecation warnings
# Test all routes and API endpoints
```

## React Compiler
```typescript
// next.config.ts
const nextConfig = {
  reactCompiler: true,  // Enable auto-memoization
}
```

## Cache Components
```typescript
// next.config.ts
const nextConfig = {
  cacheComponents: true,      // Enable use cache directive (recommended since 16.4; default in Next.js 17)
  partialPrefetching: true,   // set explicitly alongside cacheComponents
}
```

## Security: patched minimum

Run Next.js 16.5.2 or later (15.5.31 or later on the 15.x line). This page owns the minimum; other pages only repeat it, so update it here first. 16.5.3 (current stable) adds no security content.

**December 2026 release (2026-12-15)**, https://nextjs.org/blog/december-2026-security-release. The eight advisories are fixed in 16.5.2 and 15.5.31. Affected ranges are listed per advisory; for example GHSA-rq6j-fh97-5944 and GHSA-88fg-wmqf-r2vf both cover 16.0.0 to 16.5.1, so 16.4.5 is still exposed:

| Advisory | Severity | Summary |
|----------|----------|---------|
| GHSA-4f2j-f7g9-g3gf | High | Server Action redirect chain can disclose platform credentials to an attacker-controlled origin |
| GHSA-rq6j-fh97-5944 | High | Unsafe `distDir` exposes private build artifacts and Server Action encryption keys |
| GHSA-88fg-wmqf-r2vf | High | Unauthenticated `HEAD` request to a streaming Route Handler causes unbounded memory growth |
| GHSA-8887-pcm3-cj28 | High | Image Optimization denial of service via crafted TIFF |
| GHSA-7v27-pfr2-q832 | High | Image Optimization denial of service via extreme-aspect-ratio PNG |
| GHSA-v7pf-f7p7-pj9g | Medium | Cross-site scripting via cross-origin `Link` prefetch (segment-cache prefetch) |
| GHSA-v3w4-h9c5-whmh | Medium | Proxy authorization bypass via duplicate query parameters |
| GHSA-ccxq-p9j9-rxm5 | Medium | Turbopack font fetching trusts compromised certificate authorities |

Two mitigations that code must keep, whatever the version:

- Never set `distDir` inside `public/` or any other statically served directory (GHSA-rq6j-fh97-5944). The default `.next` is not affected.
- Every streaming `GET` Route Handler (for example Server-Sent Events) also exports a `HEAD` handler that returns a response without a body (GHSA-88fg-wmqf-r2vf); see [streaming.md](streaming.md).

Proxy is not an authorization boundary: since this release Proxy bypasses are treated as bugs, not vulnerabilities. Authorize where the data is read; see [proxy.md](proxy.md).

**November 2026 release (2026-11-03, 16.4.5 and 15.5.29)**, https://nextjs.org/blog/november-2026-security-release: Cache Components cross-tenant and cross-user disclosures (GHSA-mfr8-8qww-v76h, GHSA-vc7v-qv4w-wrv8, GHSA-rhh4-g77r-r9qj), plus other fixes. Superseded by the December release.

Before pinning, check https://github.com/vercel/next.js/security/advisories for anything newer.

## Minor Releases 16.1 – 16.5

| Version | Change |
|---------|--------|
| 16.1 | Turbopack filesystem cache stable and on by default for `next dev`; `next dev --inspect`; experimental bundle analyzer |
| 16.2 | `<Link transitionTypes={['slide']}>` (App Router, View Transitions); `next start --inspect`; Adapters API (`adapterPath`) stable; Server Function logging + hydration diff in dev overlay; experimental `unstable_catchError` / `unstable_retry` |
| 16.3 | `catchError` (from `next/error`) and the `retry()` prop in `error.tsx` stable; `next/root-params`; `import.meta.glob` in Turbopack; Turbopack filesystem cache on by default for `next build`; `next build` can type-check with TypeScript 7; opt-in Instant Navigations (`partialPrefetching`, requires `cacheComponents`); experimental `turbopackRustReactCompiler` and `useOffline` |
| 16.4 | Cache Components recommended for every app (`create-next-app` default, Next.js 17 default); `ensureStatic` segment config; `navigation()` / `prefetch()` (`next/cache`); `next upgrade --agent` and `experimental.agentUpgrade`; React 19.3; lazy server HMR, 20–25% smaller Turbopack disk cache, shorter production CSS Module class names and export mangling; experimental agent feedback, lazy dynamic imports, worker threads, disk cache GC |
| 16.5 | Faster Turbopack builds (Vercel dashboard benchmark: cold compile ~4.2x faster, 38% less peak memory, 14% smaller disk cache); `'use cache: remote'` entries reused across deployments; `next build --analyze`; Turbopack disk-cache GC on by default (`experimental.turbopackGc`); `<Link prefetch="navigation">`; `next upgrade --ci`; experimental `requestInsights`, `imgOptSafeMode`, Go Route Handlers (`goRoutes`). Source: https://nextjs.org/blog/next-16-5 |

### Bundle report during builds (16.5)
```bash
npx next build --analyze   # bundle report from the production build, no second compilation
npx next analyze --output  # standalone: writes the report to .next/diagnostics/analyze
```

### Per-link navigation prefetch (16.5)
```tsx
<Link href="/message/42" prefetch="navigation">Next unread</Link>
```
Prefetches the content of the target page that `await navigation()` defers (see [cache-components.md](cache-components.md)); needs `partialPrefetching: true`, otherwise it behaves like `prefetch={true}`.

### Root params (16.3)
```typescript
// app/[lang]/posts/[slug]/page.tsx — Server Components only
import { lang } from 'next/root-params'  // export names = segment names above the root layout

export default async function PostPage(props: PageProps<'/[lang]/posts/[slug]'>) {
  const { slug } = await props.params
  const language = await lang()
  return <p>{language} / {slug}</p>
}
```

### Instant Navigations (16.3, opt-in)
```typescript
// next.config.ts
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,  // requires cacheComponents
}
```
