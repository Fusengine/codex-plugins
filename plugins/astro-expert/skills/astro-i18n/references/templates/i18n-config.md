# Template: Full i18n Configuration

Complete Astro i18n setup with routing, sitemap, and translation utilities.

## astro.config.mjs

```javascript
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://example.com',

  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en-US',
          it: 'it-IT',
          es: 'es-ES'
        }
      }
    })
  ],

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'it', 'es'],
    routing: {
      prefixDefaultLocale: false
    },
    fallback: {
      it: 'en',
      es: 'en'
    }
  }
});
```

## UI text

Visible text is not declared in code: one JSON file per language (`src/i18n/en.json`, `it.json`,
`es.json`, same keys), merged by `getTranslator` in `src/lib/i18n/translate.ts`. See
[../translations.md](../translations.md).

```json
// src/i18n/en.json
{ "nav_home": "Home", "nav_about": "About", "nav_blog": "Blog", "copyright": "© 2026 Example. All rights reserved." }
```

## src/content.config.ts

```typescript
import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    author: z.string()
  })
});

export const collections = { blog };
```
