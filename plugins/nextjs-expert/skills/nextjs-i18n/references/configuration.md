---
name: configuration
description: Request config, global formats, next.config plugin, env variables
when-to-use: customize behavior, date/number formats, timezone, fallbacks
keywords: getRequestConfig, formats, timeZone, onError, getMessageFallback
priority: medium
requires: installation.md
related: plugin.md, runtime-requirements.md
---

# next-intl Configuration

## Request Configuration (legacy `requestLocale`)

`requestLocale` is deprecated in next-intl 4 and no longer recommended: prefer the `next/root-params`
form in the next section. It remains for projects that still use `setRequestLocale`.

```typescript
// modules/cores/i18n/src/services/request.ts
import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { routing } from '../config/routing'
import { loadMessages } from './load-messages'

export default getRequestConfig(async ({ requestLocale }) => {
  // `requestLocale` can be undefined (no [locale] segment): validate it, then fall back
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale

  return {
    locale,
    messages: await loadMessages(locale), // merges the JSON files of every module (installation.md)

    // Timezone
    timeZone: 'Europe/Paris',

    // Reference time for relative formatting
    now: new Date(),

    // Error handling
    onError(error) {
      console.error(error)
    },

    // Fallback for missing messages
    getMessageFallback({ namespace, key }) {
      return `${namespace}.${key}`
    }
  }
})
```

## Request Configuration with next/root-params (Next.js 16.3+)

With a root layout at `app/[locale]/layout.tsx`, read the locale natively — enables static
rendering without `setRequestLocale` and better `cacheComponents` integration.
Not available in Route Handlers / Server Actions yet: pass `locale` explicitly there.

```typescript
// modules/cores/i18n/src/services/request.ts
import * as rootParams from 'next/root-params'
import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { routing } from '../config/routing'
import { loadMessages } from './load-messages'

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {  // explicit override from callers (e.g. Server Actions) wins
    const paramValue = await rootParams.locale()
    if (!hasLocale(routing.locales, paramValue)) notFound()
    locale = paramValue
  }
  return { locale, messages: await loadMessages(locale) }
})
```

## Global Formats

```typescript
export default getRequestConfig(async () => ({
  locale,
  messages,
  formats: {
    dateTime: {
      short: { day: 'numeric', month: 'short', year: 'numeric' }
    },
    number: {
      currency: { style: 'currency', currency: 'EUR' }
    }
  }
}))
```

## Using Custom Formats

```typescript
const format = useFormatter()

// Use named format
format.dateTime(date, 'short')
format.number(price, 'currency')
```

## next.config.ts Plugin

```typescript
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin(
  './modules/cores/i18n/src/services/request.ts'
)

export default withNextIntl({
  // Plugin options
  experimental: {
    // Enable async request context
  }
})
```

## Environment Variables

```env
# Optional: Override default locale detection
NEXT_LOCALE=en
```

## Provider Configuration

```typescript
<NextIntlClientProvider
  locale={locale}
  messages={messages}
  timeZone="Europe/Paris"
  now={new Date()}
  formats={formats}
  onError={onError}
>
  {children}
</NextIntlClientProvider>
```
