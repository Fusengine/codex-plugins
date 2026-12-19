---
name: typescript
description: Types for message keys, locale types, type-safe page props, autocomplete
when-to-use: key typing, compile-time errors, autocompletion, message interfaces
keywords: AppConfig, Locale type, type-safe keys, autocomplete, isValidLocale
priority: medium
requires: installation.md, routing-setup.md
related: configuration.md
---

# next-intl TypeScript

## When to Use

- Type-safe translation keys with autocomplete
- Catch typos in translation keys at compile time
- Define locale types for params
- Strongly typed message structure

## Why Type-Safe i18n

| Without Types | With Types |
|---------------|------------|
| Runtime errors for typos | Compile-time errors |
| No autocomplete | Full autocomplete |
| Manual key checking | IDE support |

## Type-Safe Messages

next-intl 4 reads the types from `AppConfig` (the old global `IntlMessages` interface is gone). The
messages type is the merged shape of the module files, built from the reference language. Declare it
in `global.d.ts` at the project root: like `app/`, it may import every module, whereas `modules/cores/`
must not import a feature.

```typescript
// global.d.ts
import type common from '@/modules/cores/i18n/en.json'
import type { routing } from '@/modules/cores/i18n/src/config/routing'
import type shop from '@/modules/shop/src/i18n/en.json'

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number]
    Messages: { common: typeof common; shop: typeof shop } // one line per module
  }
}
```

## Auto-Complete for Keys

With the above declaration, you get autocomplete:

```typescript
const t = useTranslations('shop') // namespace = module name
t('title')  // OK, autocompleted
t('typo')   // TypeScript error: not assignable to NamespacedMessageKeys<..., "shop">
```

With `Locale` typed, `params` must use it too: `params: Promise<{ locale: Locale }>` with
`import type { Locale } from 'next-intl'`, and a plain `string` is refused by `setRequestLocale`.
A key missing from another language is not a type error (types come from English): run
`scripts/check/i18n-keys.ts` ([messages-validation.md](messages-validation.md)).

## Locale Type

```typescript
// modules/cores/i18n/src/interfaces/i18n.interface.ts
import type { routing } from '../config/routing'

export type Locale = (typeof routing.locales)[number] // the languages are declared once, in routing.ts
```

## Page Props Type

```typescript
import type { Locale } from '@/modules/cores/i18n/src/interfaces/i18n.interface'

type PageProps = {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ [key: string]: string | undefined }>
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params
  // locale is typed as Locale
}
```

## Error Handling

```typescript
// modules/cores/i18n/src/services/request.ts
import * as rootParams from 'next/root-params'
import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { routing } from '../config/routing'
import { loadMessages } from './load-messages'

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {  // `requestLocale` is deprecated: read the root param instead (Next.js 16.3+)
    const paramValue = await rootParams.locale()
    if (!hasLocale(routing.locales, paramValue)) notFound()
    locale = paramValue
  }

  return {
    locale,
    messages: await loadMessages(locale),
    onError(error) {
      console.error(error)
    },
    getMessageFallback({ namespace, key }) {
      return `${namespace}.${key}`
    }
  }
})
```

## Messages Interface

The messages type is the `Messages` entry of `AppConfig` above: one namespace per module, the shared
file is `common`. There is no separate hand-written interface to keep in sync.
