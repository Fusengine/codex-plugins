---
name: new-features
description: Astro 6/7 new features — unified dev runtime, stable Fonts API, stable CSP, Live Collections, Cloudflare support, single Rust compiler
when-to-use: learning Astro 6/7 capabilities, upgrading, using new APIs
keywords: fonts, CSP, live collections, cloudflare, dev runtime, rust compiler, strict HTML parsing
priority: medium
---

# Astro 6/7 New Features

## When to Use

- Leveraging Astro 6/7 stable features (7.1–7.5 additions at the end; sources: https://astro.build/blog/astro-750/ and the 7.5 experimental-flag docs)
- Setting up font optimization
- Implementing Content Security Policy
- Using Live Content Collections for real-time data

## Unified Dev Runtime

Dev server now uses the exact production runtime (via Vite Environment API).

**Key benefit:** No more "works in dev, breaks in prod" — especially on Cloudflare Workers (uses `workerd` runtime locally).

## Built-in Fonts API (stable)

The Fonts API is stable since Astro 6.0 — `experimental.fonts` no longer exists, configure it as a top-level option:

```typescript
// astro.config.ts
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  fonts: [{
    provider: fontProviders.google(),
    name: 'Inter',
    cssVariable: '--font-inter',
  }],
});
```

## Content Security Policy (stable)

CSP is stable since Astro 6.0 — `experimental.csp` no longer exists, configure it under `security.csp`:

```typescript
export default defineConfig({
  security: {
    csp: true, // Hash-based: auto-hashes bundled scripts/styles (SHA-256 default)
  },
});
```

## Live Content Collections

Fetch real-time external data at request time (adapter required). Live collections live in `src/live.config.ts` (not `content.config.ts`) and use `defineLiveCollection()`:

```typescript
// src/live.config.ts
import { defineLiveCollection } from 'astro:content';
import { myLiveLoader } from './loaders/live';

const news = defineLiveCollection({
  loader: myLiveLoader({ url: 'https://api.example.com/news' }),
});

export const collections = { news };
```

Query with `getLiveCollection()` / `getLiveEntry()`.

## Single Rust Compiler (Astro 7)

Astro 7 removed the Go compiler entirely — the Rust compiler is now the only `.astro` file compiler, no flag needed (`experimental.rustCompiler` no longer exists). It also enforces **strict HTML parsing**: unclosed tags and invalid HTML now raise a build error instead of being silently auto-corrected. Audit existing `.astro` templates for unclosed tags before upgrading.

## Astro 7.1 – 7.5 Additions

| Version | Feature | Usage |
|---------|---------|-------|
| 7.1 | Fine-grained CSP directives | `kind: 'element' \| 'attribute'` on CSP hashes/resources → `script-src-elem`, `script-src-attr`, `style-src-elem`, `style-src-attr` |
| 7.1 | Pagination URL control | `paginate(items, { pageSize, format: (url) => url + '.html' })` |
| 7.1 | Multiple dev servers | `astro dev --ignore-lock` (bypasses the dev lockfile) |
| 7.1 | Lower sync memory | `glob({ ..., deferRender: true })` renders entries on demand |
| 7.1 | Logger entrypoint as URL (option exists since 7.0) | `logger: { entrypoint: new URL('./src/custom-logger.js', import.meta.url) }` + `AstroRuntimeLogger` type |
| 7.2 | Opt out of sessions | `session: false` — session runtime removed from the SSR bundle |
| 7.2 | Background preview | `astro preview --background`, then `astro preview status \| logs \| stop` |
| 7.2 | Relative logger entrypoint | `logger: { entrypoint: './src/custom-logger.js' }` |
| 7.3 | Multiple preview servers | `astro preview --ignore-lock` |
| 7.3 | Logger in extension points | Custom image services (`transform(..., logger)`) and cache providers (`onRequest({ logger }, next)`) receive Astro's logger |
| 7.4 | Build timings | `astro build --timings` prints where build time goes (phases, Vite plugins, Markdown, rendering, images, integrations) |
| 7.4 | Separate build/runtime image services | `image: { service: { build: { entrypoint }, runtime: { entrypoint } } }` — `build` for prerendered pages and dev, `runtime` for on-demand pages and the image endpoint; a single service still works |
| 7.4 | `notFound()` handler | `import { notFound, pages } from 'astro/hono'` (also in `astro/fetch`) — add before `pages()` so custom entrypoints render `404.astro`; the all-in-one `astro()` handler already includes it |
| 7.4 | Font provider `getFontProperties()` | Optional in Astro 7 (required in Astro 8); built-in providers implement it; Astro warns about weights/subsets a provider cannot serve; the `init()` context gains `fetch()` |
| 7.4 | Node.js floor raised | Minimum Node 22.22.0 in 7.4.0 (22.23.4 from 7.4.2, unchanged in 7.5.1), following Astro's Node.js support policy |
| 7.5 | Portable build output | Server code resolves paths relative to the server entrypoint, so `dist/` can move to another directory or machine without rebuilding. With `@astrojs/node` standalone, ship `dist/` next to a `node_modules/` and run `node dist/server/entry.mjs`; upgrade `@astrojs/node` (11.2+) and `@astrojs/mdx` together with `astro` |
| 7.5 | `@astrojs/image-napi` image service | Rust image service (`@napi-rs/image`): `image: { service: napiImageService() }` from `@astrojs/image-napi`; no GIF processing and `position` keywords only, compared with Sharp |
| 7.5 | `serverIslands.routePrefix` | Custom prefix for server island requests (default `/_server-islands/`); must start and end with `/`, and `base` is prepended automatically |

Experimental (opt-in, not stable): `experimental.collectionStorageDrivers` (7.5, keeps a build-time collection in a storage driver such as `sqlite()` from `@astrojs/collection-storage-sqlite` via the `storage` option of `defineCollection()`; also enables `content: false` on `getCollection()`/`getEntry()`/`getEntries()`) and `experimental.collectionMetadata` (7.5, `getCollectionsMetadata()` from `astro:content`, `descriptors` on collections or loaders, `astro:collections:resolved` hook), `experimental.collectionStorage: 'chunked'` (7.1), `experimental.incrementalBuild` + per-path `cacheKey` in `getStaticPaths()` (7.2), `experimental.parallelPrerender` (7.4, renders static pages across CPU cores at the cost of memory) and `experimental.redirectPage` (7.4, custom `src/pages/3xx.astro` for static-build redirects).
