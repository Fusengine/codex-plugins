---
name: installation
description: Installation and initial configuration of next-intl with a SOLID structure
when-to-use: add i18n, new multilingual project, initial setup, configuration
keywords: setup, bun add, package, messages, routing, configuration
priority: high
requires: routing-setup.md
related: core-library.md, plugin.md
---

# next-intl Installation

## When to Use

- New multilingual Next.js project
- Adding i18n to existing project
- Need full-featured i18n (ICU, pluralization, formatting)

## Why next-intl

| Feature | next-intl | DIY |
|---------|-----------|-----|
| ICU format | Yes | Manual |
| Pluralization | Built-in | Manual |
| Type safety | Yes | Manual |
| Client hooks | Yes | No |

## Install

```bash
bun add next-intl
```

**Security: patched minimum.** Use `next-intl` 4.17.3 or later (current 4.17.4). 4.17.3 fixes pathname checks placed before the next-intl middleware in `proxy.ts` that can be bypassed with non-normalized request paths (GHSA-xccw-x2vr-f6qm, https://github.com/amannn/next-intl/security/advisories/GHSA-xccw-x2vr-f6qm): authorize where data is read instead (see [middleware-proxy.md](middleware-proxy.md)). 4.16.3 (advisories of 2026-12-03) fixed a denial of service through a long `Accept-Language` header in locale detection (GHSA-xg96-vg5r-gpm6, high), open redirects via the request path in the middleware (GHSA-7xw8-3j9f-x635) and via route params in the navigation APIs (GHSA-wwc5-pjwh-8r8x), and slow matching of localized pathnames (GHSA-8xj9-697w-gg46). Full list: https://github.com/amannn/next-intl/security/advisories. 4.17.1 moved precompiled messages to `@eloqnt/icu-minify` (add it to dependencies only if you precompile manually): https://github.com/amannn/next-intl/releases

## SOLID Project Structure

Visible text never sits in the code. Each module owns one JSON file per language, next to its code;
shared text (buttons, generic errors) lives in the shared module. The languages are the project's:
`en` and `fr` below are an example.

```
app/[locale]/
├── layout.tsx
└── page.tsx
modules/
├── cores/i18n/
│   ├── en.json                  # shared text -> namespace "common"
│   ├── fr.json
│   └── src/
│       ├── config/routing.ts
│       ├── interfaces/messages.interface.ts   # MessageLoader
│       └── services/
│           ├── load-messages.ts # merges the files of the current language
│           └── request.ts
└── shop/src/i18n/               # one folder per module: <lang>.json
    ├── en.json
    └── fr.json
global.d.ts                      # typed keys (project level: may import every module)
proxy.ts
```

## 1. Messages (JSON, one file per language per module)

```json
// modules/shop/src/i18n/en.json
{ "title": "Our shop", "items": "{count, plural, one {# item} other {# items}}" }
```

```json
// modules/shop/src/i18n/fr.json  (same keys)
{ "title": "Notre boutique", "items": "{count, plural, one {# article} other {# articles}}" }
```

The namespace is the module name (`shop`), so two modules can use the same key without collision.
Check that every language holds the same keys with
[messages-validation.md](messages-validation.md) (`scripts/check/i18n-keys.ts`).

## 1b. Merge the module files

`import.meta.glob` (Next.js 16.3 or later, Turbopack only, not available with webpack or on 16.0 to 16.2;
introduced in the 16.3 release, https://nextjs.org/blog/next-16-3#built-in-glob-imports) finds
every module file at build time, so the loader never names a module and `cores` never imports a
feature. Each file is its own lazy chunk; only the current language is loaded.

```typescript
// modules/cores/i18n/src/services/load-messages.ts
import type { MessageLoader } from '../interfaces/messages.interface'

const files = import.meta.glob<unknown>(['/modules/*/src/i18n/*.json', '/modules/cores/i18n/*.json'], {
  import: 'default',
})

/** `<namespace>/<lang>` -> loader. Namespace = module folder; the shared module is `common`. */
const loaders = new Map<string, MessageLoader>()
for (const [path, load] of Object.entries(files)) {
  const match = /^\/modules\/([^/]+)\/(?:src\/)?i18n\/([^/]+)\.json$/.exec(path)
  if (match) loaders.set(`${match[1] === 'cores' ? 'common' : match[1]}/${match[2]}`, load)
}

/** Messages of one language, one namespace per module. Only this language is imported. */
export async function loadMessages(locale: string): Promise<Record<string, unknown>> {
  const entries = await Promise.all(
    [...loaders]
      .filter(([key]) => key.endsWith(`/${locale}`))
      .map(async ([key, load]) => [key.split('/')[0], await load()] as const),
  )
  return Object.fromEntries(entries)
}
```

```typescript
// modules/cores/i18n/src/interfaces/messages.interface.ts
/** Loads the JSON file of one module for one language. */
export type MessageLoader = () => Promise<unknown>
```

A new module needs only its JSON files. For typed keys add one line to `global.d.ts`
([typescript.md](typescript.md)). Below 16.3, or under webpack, the glob is not available: list the
modules by hand, one loader each with a static path and one variable:
`` shop: (l) => import(`@/modules/shop/src/i18n/${l}.json`) `` (worked in a Turbopack `next build`
16.5; not run under webpack). Do not build the module name into the path (`@/modules/${name}/...`):
that made `next build` fail with "Cannot find module".

## 2. Request Config

```typescript
// modules/cores/i18n/src/services/request.ts
// Reads the `[locale]` root segment with next/root-params (Next.js 16.3+, root layout at
// app/[locale]/layout.tsx). The old `requestLocale` parameter is deprecated in next-intl 4.
import * as rootParams from 'next/root-params'
import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { routing } from '../config/routing'
import { loadMessages } from './load-messages'

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {  // an explicit override from the caller wins
    const paramValue = await rootParams.locale()
    if (!hasLocale(routing.locales, paramValue)) notFound()
    locale = paramValue
  }
  return { locale, messages: await loadMessages(locale) }
})
```

The provider in the layout needs no `messages` prop: `<NextIntlClientProvider>{children}</NextIntlClientProvider>`
passes the current language only. Typed keys: [typescript.md](typescript.md).

## 3. next.config.ts

```typescript
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./modules/cores/i18n/src/services/request.ts')

export default withNextIntl({
  // Other Next.js config
})
```

## 4. Minimal Example

```typescript
// modules/shop/components/ShopList.tsx
import { useTranslations } from 'next-intl'

export function ShopList({ count }: { count: number }) {
  const t = useTranslations('shop') // namespace = module name
  return (
    <section>
      <h2>{t('title')}</h2>
      <p>{t('items', { count })}</p>
    </section>
  )
}
```

`app/[locale]/page.tsx` only composes module components. Shared text: `useTranslations('common')`.
