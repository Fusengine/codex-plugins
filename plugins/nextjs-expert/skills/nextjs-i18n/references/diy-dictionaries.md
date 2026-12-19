---
name: diy-dictionaries
description: Minimalist dependency-free approach, full control over message loading
when-to-use: zero dependencies, simple projects, full control, server components only
keywords: DIY i18n, dictionaries, getDictionary, minimalist, zero deps
priority: low
requires: installation.md
related: diy-locale-detection.md, core-library.md
---

# DIY i18n - Dictionaries (No Library)

## When to Use

- Minimal i18n without dependencies
- Full control over translation loading
- Server Components only (no client hydration)
- Simple projects with few translations

## Why DIY vs next-intl

| DIY | next-intl |
|-----|-----------|
| 0 dependencies | ~50KB |
| Manual pluralization | ICU format |
| No client hooks | useTranslations |
| Full control | Convention-based |

## Structure

Same files as next-intl: one `<lang>.json` per language in each module, shared text in the shared
module ([installation.md](installation.md)). Only the code that reads them differs.

```
modules/
├── cores/i18n/
│   ├── en.json, fr.json           # shared text -> "common"
│   └── src/
│       ├── config/locales.ts
│       ├── interfaces/i18n.interface.ts
│       └── services/dictionary.service.ts
└── shop/src/i18n/                 # en.json, fr.json
```

## Config

```typescript
// modules/cores/i18n/src/config/locales.ts
export const locales = ['en', 'fr'] as const
export const defaultLocale = 'en'
export type Locale = (typeof locales)[number]
```

## Interface

```typescript
// modules/cores/i18n/src/interfaces/i18n.interface.ts
import type { Locale } from '../config/locales'

export interface LangPageProps {
  params: Promise<{ lang: Locale }>
}
```

```typescript
// global.d.ts (project root: may import every module, `cores` may not)
import type common from '@/modules/cores/i18n/en.json'
import type shop from '@/modules/shop/src/i18n/en.json'

declare global {
  /** Merged dictionary of one language, typed from the English files. One line per module. */
  interface Dictionary {
    common: typeof common
    shop: typeof shop
  }
}
```

## Dictionary Service

```typescript
// modules/cores/i18n/src/services/dictionary.service.ts
import 'server-only'
import type { Locale } from '../config/locales'
import { loadMessages } from './load-messages' // the glob loader of installation.md (section 1b)

/** Merge the JSON files of one language. */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return (await loadMessages(locale)) as unknown as Dictionary
}
```

## Usage

```typescript
// app/[lang]/page.tsx
import { getDictionary } from '@/modules/cores/i18n/src/services/dictionary.service'
import type { LangPageProps } from '@/modules/cores/i18n/src/interfaces/i18n.interface'

export default async function HomePage({ params }: LangPageProps) {
  const { lang } = await params
  const dict = await getDictionary(lang)
  return <h1>{dict.shop.title}</h1>
}
```
