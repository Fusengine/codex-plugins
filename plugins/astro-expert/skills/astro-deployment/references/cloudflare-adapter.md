---
name: cloudflare-adapter
description: "@astrojs/cloudflare v15 adapter for Astro 7.5+ — Workers, D1, KV, R2, cloudflare.config.ts and the cf CLI; v14 (Wrangler) kept for existing projects, with a v14 to v15 migration"
when-to-use: Deploying Astro to Cloudflare Workers with platform bindings, or migrating an adapter v14 project from Wrangler to cf
keywords: Cloudflare, Workers, D1, KV, R2, cf, cloudflare.config.ts, cf/config, wrangler, cloudflare:workers, astrojs/cloudflare
priority: high
---

# Cloudflare Adapter

Sources: [@astrojs/cloudflare adapter docs](https://docs.astro.build/en/guides/integrations-guide/cloudflare/), [Astro deploy guide](https://docs.astro.build/en/guides/deploy/cloudflare/), [`@astrojs/cloudflare@15.0.0` release notes](https://github.com/withastro/astro/releases), [cf programmatic configuration](https://developers.cloudflare.com/cf/projects/cloudflare-config/), [cf Wrangler migration](https://developers.cloudflare.com/cf/wrangler/migrate/).

## When to Use

- Deploying to Cloudflare Workers (edge computing)
- Using Cloudflare D1 (SQLite), KV (key-value), or R2 (object storage)
- Since Astro 6: `astro dev` / `astro preview` run on workerd (same as production)
- Upgrading an adapter v14 project (Wrangler) to v15 (`cf`)

## Requirements (v15, current)

- `@astrojs/cloudflare` v15 (released 2026-12-11), which peers `astro ^7.5.0`
- Node.js 22.23.4+ (the Astro 7 floor); `cf` supports the Node.js LTS releases and the latest active release, and does not support Bun for loading `cloudflare.config.ts`
- `cf` as a dev dependency (`npm install --save-dev cf`); `"type": "module"` in `package.json` so `cloudflare.config.ts` loads without warnings
- Wrangler is no longer a peer dependency of the adapter

v14 (the last Wrangler-based line, peers `astro ^7.4.0` and `wrangler ^4.125.0`) and v13 (peers `astro ^6`) are older lines; the sections marked v14 below apply only while a project stays on them.

## Install

```bash
npx astro add cloudflare          # installs the adapter, updates astro.config.mjs, creates cloudflare.config.ts
# manual install
npm install @astrojs/cloudflare
npm install --save-dev cf
```

## astro.config.mjs

```js
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  output: 'server',
  adapter: cloudflare({
    imageService: 'cloudflare-binding', // default (Cloudflare Images binding)
  }),
});
```

Local bindings (D1/KV/R2) work in `astro dev` out of the box — the adapter runs the Cloudflare Vite plugin on workerd; `platformProxy` is no longer a documented option. Adapter options accepted from `@cloudflare/vite-plugin`: `auxiliaryWorkers`, `inspectorPort`, `persistState`, `remoteBindings`, `experimental.headersAndRedirectsDevModeSupport`. The `configPath` option was removed in v15: configuration is always read from `cloudflare.config.ts` in the project root.

## cloudflare.config.ts (v15)

Astro generates a default configuration (Worker name from the `package.json` `name` field or the folder name) when the file is absent; create it for custom settings. `name` and `compatibilityDate` are required in a Worker definition.

```ts
import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'my-astro-app',
    compatibilityDate: '2026-12-01', // set to the day you deploy
    compatibilityFlags: ['nodejs_compat'],
    env: {
      DB: bindings.d1({ name: 'my-database' }),
      KV: bindings.kv(),
      STORAGE: bindings.r2({ name: 'my-bucket' }),
      PUBLIC_APP_URL: bindings.text('https://my-app.workers.dev'),
    },
  },
});
```

Bindings that `cf` can auto-provision (KV for sessions, Images) are created on deploy. Secret values never go in the config (the name can be declared with `bindings.secret()`): pass the values with `npx cf deploy --secrets-file .secrets`, and put local-only values in `.dev.vars` at the project root. Custom 404 pages need `worker.assets.notFoundHandling: '404-page'`.

## Commands (v15)

| Task | Command |
|------|---------|
| Develop (workerd) | `npx cf dev` (or `astro dev`) |
| Build | `npx cf build` (runs `astro build`, not the `build` script) |
| Deploy | `npx cf deploy` |
| Deploy a prebuilt output (CI) | `npx cf build` then `npx cf deploy --prebuilt` |
| Generate binding types | `npx cf workers types` (also automatic in dev and build) |

Build output is written to `.cloudflare/output/v1/`: rebuild existing projects before `astro preview` or deploying with `cf`. For Workers Builds, set the build command to `npx cf build` and the deploy command to `npx cf deploy --prebuilt`. If your `build` script has extra steps, chain `cf build` inside it (for example `tsc -b && cf build`).

## Migrate from v14 (Wrangler) to v15 (cf)

1. Upgrade: `npx @astrojs/upgrade` (Astro 7.5+ is required), then `npm install --save-dev cf`.
2. Commit the result: `cf migrate` writes nothing while `git status` reports changes (`--force` overrides only that check).
3. Preview, then convert: `npx cf migrate --dry-run`, then `npx cf migrate`. It detects Astro, generates `cloudflare.config.ts` from the single `wrangler.toml`/`wrangler.json`/`wrangler.jsonc` in the directory (`--wrangler-config <path>` for another location) and lists the follow-up items to finish by hand (build settings move to `vite.config.ts`, `CLOUDFLARE_ENV` becomes `--mode <name>`). Options are only `--wrangler-config`, `--dry-run` and `--force`: the `--bundler vite` flag quoted in the 15.0.0 release notes and in the adapter's build error is rejected by current `cf` (`Unknown argument: bundler`).
4. Remove the `configPath` adapter option if you set it.
5. Replace `wrangler dev` / `wrangler deploy` with `cf dev` / `cf deploy`.
6. Rebuild, then run `astro preview` or `cf deploy`.

The v15 build fails with a migration hint when a `wrangler.json`, `wrangler.jsonc` or `wrangler.toml` exists without `cloudflare.config.ts`; the Worker name, bindings and entrypoint of the Wrangler file would otherwise be ignored silently.

## wrangler.toml (v14 only)

Optional for simple projects on v14 (Astro generates a default config). `wrangler.jsonc` is also supported there.

```toml
name = "my-astro-app"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "DB"
database_name = "my-database"
database_id = "your-database-id"

[[kv_namespaces]]
binding = "KV"
id = "your-kv-namespace-id"

[[r2_buckets]]
binding = "STORAGE"
bucket_name = "my-bucket"
```

## Access Bindings in Astro

```ts
// In .astro frontmatter or API routes
import { env } from 'cloudflare:workers';
const { DB, KV } = env;

// D1 query
const result = await DB.prepare('SELECT * FROM posts').all();

// KV get/set
await KV.put('key', 'value');
const val = await KV.get('key');

// cf object and execution context
const country = Astro.request.cf?.country;
Astro.locals.cfContext.waitUntil(somePromise);
```

## Per-Page Prerender

```ts
// Mix static + SSR per page
export const prerender = true;  // Static
export const prerender = false; // SSR (default in server mode)
```

## Key Breaking Change (Astro 6 / adapter v13)

`Astro.locals.runtime` was removed: use `import { env } from 'cloudflare:workers'` for env/bindings, `Astro.request.cf` for the `cf` object, global `caches`, and `Astro.locals.cfContext` for the `ExecutionContext`. Cloudflare Pages deployment is no longer supported (Workers only). `Astro.glob()` removed — use `import.meta.glob()`.

## Astro 7.3: `finalize()` for Custom Worker Entrypoints

With `@astrojs/cloudflare` 14.3+ (also in v15), custom `astro/fetch` pipelines should pass the response through `finalize()` to apply cookies and CDN cache defaults:

```ts
import { astro, FetchState } from 'astro/fetch';
import { cf, finalize } from '@astrojs/cloudflare/fetch';

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const state = new FetchState(request);
    const asset = await cf(state, env, ctx);
    if (asset) return asset;
    return finalize(state, await astro(state));
  },
};
```
