---
name: cache-components
description: Explicit caching control with use cache directive, tags, and lifetime
when-to-use: caching functions and components, granular cache invalidation
keywords: use cache, cacheTag, cacheLife, updateTag, revalidateTag
priority: medium
requires: caching.md, directives.md
related: rendering.md
---

# Cache Components (use cache)

## When to Use

- Explicit control over caching
- Setting cache lifetimes
- Tagging cached data
- Immediate vs background revalidation

## Why Cache Components

| Feature | Benefit |
|---------|---------|
| Explicit | No implicit caching surprises |
| Tags | Granular invalidation |
| Profiles | Preset lifetimes |
| Variants | Private vs public cache |

## Enable Cache Components

Recommended for every app since 16.4; `create-next-app` enables it by default and it becomes the default in Next.js 17.
```typescript
// next.config.ts
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,  // set explicitly (unset logs a warning); false only while migrating an app that adopted Cache Components before Partial Prefetching
}
```
Requires the Node.js runtime: remove any `runtime` segment config export (including `'edge'`).

**Security: patched minimum.** Run 16.5.2 or later (see [upgrade.md](upgrade.md), Security: patched minimum). Cache Components apps in particular need the November 2026 fixes (16.4.5, included in 16.5.2): earlier releases disclose cached content across tenants/users (GHSA-mfr8-8qww-v76h when the same `use cache` function is called directly and through `unstable_cache`; GHSA-vc7v-qv4w-wrv8 for nested `use cache` functions reading root params; GHSA-rhh4-g77r-r9qj for binary arguments) — https://nextjs.org/blog/november-2026-security-release.

## Keep Routes Static (16.4)
```typescript
// app/blog/layout.tsx — build fails if dynamic content enters the stage
export const ensureStatic = 'navigation'  // 'auto' | 'shell' | 'prefetch' | 'navigation' | false
```
Works only with `cacheComponents`; not allowed in Client Components.

## Defer Work to Later Navigation Stages (16.4)
```typescript
import { navigation, prefetch } from 'next/cache'

async function Thread({ id }: { id: string }) {
  await navigation()  // runs on navigation only (excluded from App Shell and per-link prefetch)
  // await prefetch() // excluded from the App Shell, may run during per-link prefetch
  return <ThreadView thread={await getThread(id)} />
}
```
Both require `cacheComponents`; wrap the consumer in `<Suspense>` so a fallback renders in the prefetched output.

Since 16.5, a link the user is very likely to click can prefetch that deferred content too (only effective with `partialPrefetching: true`; without it, `prefetch="navigation"` behaves like `prefetch={true}`):
```tsx
<Link href="/message/42" prefetch="navigation">Next unread</Link>
```
Source: https://nextjs.org/blog/next-16-5

## use cache Directive
```typescript
// File-level cache
'use cache'

async function getProducts() {
  return await db.product.findMany()
}
```

## Function-level Cache
```typescript
async function getUser(id: string) {
  'use cache'
  return await db.user.findUnique({ where: { id } })
}
```

## Cache with Tags
```typescript
import { cacheTag } from 'next/cache'

async function getProducts() {
  'use cache'
  cacheTag('products')
  return await db.product.findMany()
}
```

## Cache Lifetime Profiles
```typescript
import { cacheLife } from 'next/cache'

async function getData() {
  'use cache'
  cacheLife('hours')  // 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'max'
  const res = await fetch(url)
  return res.json() // return serializable data, never the Response
}
```

## Revalidation
```typescript
'use server'
import { revalidateTag, updateTag } from 'next/cache'

// Background refresh (stale-while-revalidate)
export async function refreshProducts() {
  revalidateTag('products', 'max')  // single-arg form is deprecated in v16
}

// Immediate refresh (read-your-writes)
export async function updateProduct(id: string, name: string) {
  await db.product.update({ where: { id }, data: { name } })
  updateTag(`product-${id}`)  // Immediate consistency
}
```

## Client Refresh
```typescript
'use client'
import { useRouter } from 'next/navigation'

export function RefreshButton() {
  const router = useRouter()
  return <button onClick={() => router.refresh()}>Refresh</button>
}
```

## Cache Variants
```typescript
'use cache: private'  // User-specific cache
'use cache: remote'   // CDN/Edge cache
```

### Remote entries across deployments (16.5)
With Turbopack production builds, a `'use cache: remote'` entry is reused by the next deployment while the function's code, its dependencies, the Next.js version and the env vars it reads are unchanged (and the entry has not expired or been invalidated). Not reused: dynamic `process.env` access in cached code (`process.env[key]`, `parseConfig(process.env)`) and webpack builds, where the key includes the build ID. Read env vars by name in cached code to keep entries reusable. A durable cache handler is needed for entries to outlive a deployment. Sources: https://nextjs.org/blog/next-16-5, https://nextjs.org/docs/app/api-reference/directives/use-cache-remote

## vs Old Caching Model
| Old (implicit) | New (explicit) |
|----------------|----------------|
| fetch cache | `use cache` directive |
| revalidate option | `cacheLife()` |
| unstable_cache | `use cache` function (do not call the same `use cache` function from inside `unstable_cache`: GHSA-mfr8-8qww-v76h) |
