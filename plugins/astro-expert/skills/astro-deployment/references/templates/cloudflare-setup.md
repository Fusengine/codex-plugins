---
name: cloudflare-setup-template
description: Complete Cloudflare Workers setup for Astro 7.5+ (@astrojs/cloudflare v15, cloudflare.config.ts and the cf CLI) with D1, KV, and R2 bindings; a v14 (Wrangler) variant is kept at the end
type: template
---

# Cloudflare Workers Setup Template

Sources: [adapter docs](https://docs.astro.build/en/guides/integrations-guide/cloudflare/), [deploy guide](https://docs.astro.build/en/guides/deploy/cloudflare/), [cf configuration](https://developers.cloudflare.com/cf/projects/cloudflare-config/).

## Install

```bash
# add to an existing project (installs the adapter, updates astro.config.mjs, creates cloudflare.config.ts)
npx astro add cloudflare
npm install --save-dev cf
```

`cloudflare.config.ts` needs `"type": "module"` in `package.json`, and `cf` does not load it under Bun.

## astro.config.mjs

```js
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  output: 'server',
  adapter: cloudflare({
    imageService: 'cloudflare',
  }),
});
```

Bindings work in `astro dev` (workerd) without extra options — `platformProxy` is no longer a documented adapter option.

## cloudflare.config.ts

`name` and `compatibilityDate` are required. Replace the date with the day you deploy.

```ts
import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'my-astro-app',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    env: {
      DB: bindings.d1({ name: 'my-db' }),
      CACHE: bindings.kv(),
      UPLOADS: bindings.r2({ name: 'my-uploads' }),
      PUBLIC_APP_URL: bindings.text('https://my-app.workers.dev'),
    },
  },
});
```

## .dev.vars (local secrets only)

```ini
# Do not commit this file
DB_PASSWORD=<your-password>
```

## src/pages/api/data.ts

```ts
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const GET: APIRoute = async () => {
  const { DB, CACHE } = env;

  // Try cache first
  const cached = await CACHE.get('data');
  if (cached) return new Response(cached);

  // Query D1
  const { results } = await DB.prepare('SELECT * FROM items LIMIT 10').all();
  const json = JSON.stringify(results);

  // Cache for 5 minutes
  await CACHE.put('data', json, { expirationTtl: 300 });
  return new Response(json, { headers: { 'Content-Type': 'application/json' } });
};
```

## Develop and deploy

```bash
npx cf dev                                  # local development on workerd
npx cf deploy                               # build and deploy
npx cf deploy --secrets-file .secrets       # set secrets at deploy time
# CI (Workers Builds): build command `npx cf build`, deploy command `npx cf deploy --prebuilt`
```

## Variant: adapter v14 (Wrangler)

Only for projects that have not migrated; see `references/cloudflare-adapter.md` for the v14 to v15 migration.

```bash
npm install wrangler@4 --save-dev
npx wrangler deploy
```

```toml
# wrangler.toml
name = "my-astro-app"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "DB"
database_name = "my-db"
database_id = "xxxx-xxxx-xxxx"

[[kv_namespaces]]
binding = "CACHE"
id = "xxxx-xxxx-xxxx"

[[r2_buckets]]
binding = "UPLOADS"
bucket_name = "my-uploads"

[vars]
PUBLIC_APP_URL = "https://my-app.workers.dev"
```
