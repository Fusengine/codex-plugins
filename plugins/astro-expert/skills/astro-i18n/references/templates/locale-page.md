# Template: Locale-Aware Page

Complete page component with locale detection, translations, and hreflang.

## src/pages/[locale]/about.astro

```astro
---
import { getRelativeLocaleUrl } from 'astro:i18n';
import BaseLayout from '../../layouts/BaseLayout.astro';
import { getTranslator } from '../../lib/i18n/translate';

export function getStaticPaths() {
  return [
    { params: { locale: 'it' } },
    { params: { locale: 'es' } }
  ];
}

const { locale } = Astro.params;
const t = getTranslator(locale, 'about'); // src/modules/about/src/i18n/<lang>.json
const common = getTranslator(locale, 'common'); // src/i18n/<lang>.json
const currentLocale = Astro.currentLocale ?? 'en';
---

<BaseLayout title={t('title')} locale={currentLocale}>
  <main>
    <h1>{t('heading')}</h1>
    <p>{t('description')}</p>
    <a href={getRelativeLocaleUrl(currentLocale, 'blog')}>
      {common('nav_blog')}
    </a>
  </main>
</BaseLayout>
```

## src/pages/about.astro (Default locale — English)

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { getTranslator } from '../lib/i18n/translate';

const t = getTranslator('en', 'about');
---

<BaseLayout title={t('title')} locale="en">
  <main>
    <h1>{t('heading')}</h1>
    <p>{t('description')}</p>
  </main>
</BaseLayout>
```

## src/layouts/BaseLayout.astro (with hreflang)

```astro
---
import { getAbsoluteLocaleUrl } from 'astro:i18n';

interface Props {
  title: string;
  locale: string;
  path?: string;
}

const { title, locale, path = Astro.url.pathname } = Astro.props;
const locales = ['en', 'it', 'es'];
const localeMap: Record<string, string> = {
  en: 'en-US', it: 'it-IT', es: 'es-ES'
};
---

<!doctype html>
<html lang={locale}>
  <head>
    <meta charset="UTF-8" />
    <title>{title}</title>
    {locales.map(l => (
      <link rel="alternate" hreflang={localeMap[l]}
            href={getAbsoluteLocaleUrl(l, path)} />
    ))}
    <link rel="alternate" hreflang="x-default"
          href={getAbsoluteLocaleUrl('en', path)} />
  </head>
  <body>
    <slot />
  </body>
</html>
```
