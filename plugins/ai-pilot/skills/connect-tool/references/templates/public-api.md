---
name: public-api
description: Complete read-only tool for a public API that needs no key (endoflife.date)
when-to-use: Writing a tool for a service without a key, or seeing what a finished tool looks like
keywords: template, example, read-only, public api, endoflife
priority: high
related: shared-files.md, shared-request.md, with-key.md
---

# Public API, No Key

Two files on top of [shared-files.md](shared-files.md) and [shared-request.md](shared-request.md). The service is real: [endoflife.date](https://endoflife.date/docs/api/v1/) lists product versions and their end-of-support dates.

```typescript
// scripts/connect/interfaces/endoflife.ts
/** Answer of `GET /products`, limited to the fields used. */
export interface ProductList {
  result: { name: string; aliases: string[]; label: string; category: string }[];
}

/** Answer of `GET /products/{product}`, limited to the fields used. */
export interface ProductDetails {
  result: {
    releases: {
      name: string;
      isLts: boolean;
      isMaintained: boolean;
      eolFrom: string | null;
      latest: { name: string } | null;
    }[];
  };
}
```

```typescript
// scripts/connect/endoflife.ts
/**
 * Read product versions and end-of-support dates from endoflife.date. Read-only, no key.
 * API documentation: https://endoflife.date/docs/api/v1/
 *
 * Usage: bun scripts/connect/endoflife.ts --help
 */
import type { CommandInput, Row } from "./interfaces/connect";
import type { ProductDetails, ProductList } from "./interfaces/endoflife";
import { ConnectError, EXIT } from "./lib/connect-error";
import { requestJson } from "./lib/request";
import { runTool } from "./lib/run-tool";

const API = "https://endoflife.date/api/v1";
const HELP = `Product versions and end-of-support dates (endoflife.date). Read-only.

  bun scripts/connect/endoflife.ts products [text]       products whose name holds the text
  bun scripts/connect/endoflife.ts releases <product>    versions of a product, newest first

  --limit <n>   rows printed (default 20)
  --json        JSON instead of a table
  --help        this text

Exit code: 0 done, 1 refused or not found, 2 wrong usage, 3 service unavailable, try later.`;

async function products({ args: [text = ""] }: CommandInput): Promise<Row[]> {
  const { result } = (await requestJson(`${API}/products`)) as ProductList;
  const wanted = text.toLowerCase();
  return result
    .filter(({ name, label, aliases }) => [name, label, ...aliases].some((word) => word.toLowerCase().includes(wanted)))
    .map(({ name, label, category }) => ({ name, label, category }));
}

async function releases({ args: [product] }: CommandInput): Promise<Row[]> {
  if (!product) throw new ConnectError("Name a product; `products <text>` finds its exact name.", EXIT.usage);
  const { result } = (await requestJson(`${API}/products/${encodeURIComponent(product)}`)) as ProductDetails;
  return result.releases.map(({ name, latest, isLts, isMaintained, eolFrom }) => ({
    name,
    latest: latest?.name ?? null,
    lts: isLts,
    maintained: isMaintained,
    endOfLife: eolFrom,
  }));
}

await runTool(HELP, { products, releases });
```

## What it prints

```text
$ bun scripts/connect/endoflife.ts releases nodejs --limit 3
name	latest	lts	maintained	endOfLife
26	26.15.0	true	true	2029-04-30
25	25.9.0	false	false	2026-06-01
24	24.24.0	true	true	2028-04-30
First 3 rows only: raise --limit for more.

$ bun scripts/connect/endoflife.ts releases nopething
GET endoflife.date/api/v1/products/nopething: refused with status 404.
```
