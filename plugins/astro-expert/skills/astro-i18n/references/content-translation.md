# Content Translation with Astro i18n

## Overview

Organize translated content using Content Collections with locale-specific directories or a locale field in frontmatter.

## Approach 1: Locale Directories

```text
src/content/
└── blog/
    ├── en/
    │   ├── getting-started.mdx
    │   └── tutorial.mdx
    ├── it/
    │   ├── getting-started.mdx
    │   └── tutorial.mdx
    └── es/
        └── getting-started.mdx
```

```typescript
// src/content.config.ts
import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    locale: z.enum(['en', 'it', 'es']).optional()
  })
});

export const collections = { blog };
```

## Fetching Locale-Specific Content

```astro
---
// src/pages/[locale]/blog/index.astro
import { getCollection } from 'astro:content';

const { locale } = Astro.params;

// Filter posts by locale directory
const posts = await getCollection('blog', (entry) =>
  entry.id.startsWith(`${locale}/`)
);
---
```

## Approach 2: Translation Files (JSON)

For UI strings (navigation, labels, buttons): never a `.ts` object in the code. One JSON file per
language in each module (shared text in `src/i18n/`), merged by `getTranslator`. Full setup:
[translations.md](translations.md).

```astro
---
import { getTranslator } from '../lib/i18n/translate';

const t = getTranslator(Astro.currentLocale ?? 'en', 'common');
---

<nav>
  <a href="/">{t('home')}</a>
  <a href="/about">{t('about')}</a>
</nav>
```

## Generating Static Routes

```astro
---
// src/pages/[locale]/blog/[slug].astro
import { getCollection } from 'astro:content';

export async function getStaticPaths() {
  const posts = await getCollection('blog');
  return posts.map(post => {
    const [locale, ...slugParts] = post.id.split('/');
    return {
      params: { locale, slug: slugParts.join('/').replace(/\.mdx?$/, '') },
      props: { post }
    };
  });
}
---
```
