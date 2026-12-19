---
name: translations
description: Visible text in JSON, one file per language in each module, merged at build time with typed keys
when-to-use: any translated Astro site with UI text (navigation, labels, buttons)
keywords: translations, json, import.meta.glob, getTranslator, typed keys, modules
---

# Translations: JSON per Module

Visible text never sits in the code. Each module owns one JSON file per language, next to its code;
text shared by several modules lives in `src/i18n/`. Every language file holds the same keys. The
languages are the project's (`en`, `fr` below). Astro has no translation runtime of its own: the
files are read at build time with `import.meta.glob`, so nothing but the rendered text of the
current language reaches the browser.

```text
src/
├── i18n/en.json, fr.json                 # shared text -> namespace "common"
├── interfaces/i18n.interface.ts          # Namespaces: typed keys
├── lib/i18n/translate.ts                 # merges the files
└── modules/shop/
    ├── components/ShopList.astro
    └── src/i18n/en.json, fr.json         # namespace "shop"
```

## Files

```json
// src/modules/shop/src/i18n/en.json
{ "title": "Our shop", "items": "{count} items" }
```

```json
// src/modules/shop/src/i18n/fr.json  (same keys)
{ "title": "Notre boutique", "items": "{count} articles" }
```

Keys are flat (`"items"`, not nested) and `{name}` marks a value. The namespace is the module folder,
so two modules can use the same key without collision.

## Typed Keys

```typescript
// src/interfaces/i18n.interface.ts
import type common from '../i18n/en.json'
import type shop from '../modules/shop/src/i18n/en.json'

/** Namespace -> messages of the reference language. Add a line when a module gets a file. */
export interface Namespaces {
  common: typeof common
  shop: typeof shop
}

/** Messages of every language: language -> namespace -> key -> text. */
export type Catalog = Record<string, Record<string, Record<string, string>>>
```

## Merge and Translate

```typescript
// fragment: needs the astro/client types (import.meta.glob); file src/lib/i18n/translate.ts
import type { Catalog, Namespaces } from '../../interfaces/i18n.interface'

/** Every JSON file, read at build time. Module folder = namespace; the shared folder is `common`. */
const files = import.meta.glob<Record<string, string>>(['/src/modules/*/src/i18n/*.json', '/src/i18n/*.json'], {
  eager: true,
  import: 'default',
})

const catalog: Catalog = {}
for (const [path, messages] of Object.entries(files)) {
  const match = /^\/src\/(?:modules\/([^/]+)\/src\/)?i18n\/([^/]+)\.json$/.exec(path)
  if (match) (catalog[match[2]] ??= {})[match[1] ?? 'common'] = messages
}

/**
 * Translator for one language and one module. Keys are typed from the English file.
 *
 * @param lang - Current language, e.g. `Astro.currentLocale`.
 * @param namespace - Module name, or `common` for the shared file.
 * @returns A function that returns the text of a key, `{name}` placeholders replaced.
 */
export function getTranslator<N extends keyof Namespaces>(lang: string, namespace: N) {
  return (key: keyof Namespaces[N] & string, values: Record<string, string | number> = {}): string =>
    (catalog[lang]?.[namespace]?.[key] ?? key).replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? `{${name}}`))
}
```

The function is called `getTranslator`, not `useTranslations`: it is not a hook, and the harness
refuses a `use*` function outside a `hooks/` folder.

## In a Component

```astro
---
// src/modules/shop/components/ShopList.astro
import type { ShopListProps } from '../../../interfaces/i18n.interface'
import { getTranslator } from '../../../lib/i18n/translate'

type Props = ShopListProps // { lang: string; count: number }, declared in interfaces/
const { lang, count } = Astro.props
const t = getTranslator(lang, 'shop')
---

<section>
  <h2>{t('title')}</h2>
  <p>{t('items', { count })}</p>
</section>
```

A page passes `lang={Astro.currentLocale}` (or the `locale` param of `src/pages/[locale]/`). `t('nope')`
is a TypeScript error; a key missing from `fr.json` is not (types come from English): run the check
below. For a framework island (React, Vue...), translate in the `.astro` page and pass the strings as props.

## Same Keys in Every Language

Keep this small script in the project's `scripts/check/` (look there first, reuse it if it exists):

```typescript
// scripts/check/i18n-keys.ts
// Usage: bun scripts/check/i18n-keys.ts [root]   (exit 1 on any difference; read-only)
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const LANG_FILE = /^[a-z]{2,3}(-[A-Za-z]{2,4})?\.json$/
const SKIP = new Set(['node_modules', '.git', 'dist', 'vendor', 'build'])

/** Every key of a JSON object as a dotted path. */
function flatten(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return [prefix]
  return Object.entries(value).flatMap(([key, child]) => flatten(child, prefix ? `${prefix}.${key}` : key))
}

/** Folders that hold a <lang>.json file, with their file names. The project's languages are those
 * found in all folders: a module that lacks one of them is a defect. */
function findFolders(dir: string, found: Map<string, string[]> = new Map()): Map<string, string[]> {
  const entries = readdirSync(dir, { withFileTypes: true })
  const langs = entries.filter((e) => e.isFile() && LANG_FILE.test(e.name)).map((e) => e.name)
  if (langs.length >= 1) found.set(dir, langs)
  for (const e of entries) if (e.isDirectory() && !SKIP.has(e.name)) findFolders(join(dir, e.name), found)
  return found
}

const root = process.argv[2] ?? '.'
const folders = findFolders(root)
const projectLangs = new Set([...folders.values()].flat())
let problems = 0

for (const [dir, files] of folders) {
  const keys = new Map(files.map((f) => [f, new Set(flatten(JSON.parse(readFileSync(join(dir, f), 'utf8'))))]))
  const all = new Set([...keys.values()].flatMap((set) => [...set]))
  for (const [file, set] of keys) {
    const missing = [...all].filter((k) => !set.has(k))
    if (missing.length) {
      problems += missing.length
      console.error(`${relative(root, join(dir, file))}: missing ${missing.join(', ')}`)
    }
  }
  for (const lang of projectLangs) {
    if (!files.includes(lang)) {
      problems++
      console.error(`${relative(root, dir)}: no ${lang}`)
    }
  }
}
console.log(`${folders.size} translation folders, ${problems} problem(s)`)
process.exit(problems ? 1 : 0)
```

Run `bun scripts/check/i18n-keys.ts src` before `astro build`.
