---
name: messages-validation
description: Check that every language file of every module holds the same keys; ICU syntax, unused keys, CI
when-to-use: translation validation, missing keys, ICU syntax, CI checks, cleanup
keywords: missing translations, same keys, scripts/check, ICU syntax, unused keys detection
priority: medium
requires: translations.md
related: extraction.md, integrations.md
---

# next-intl Messages Validation

Types come from the English files, so a key missing in `fr.json` is not a type error. The check
below catches it. It is read-only and works on any stack that keeps `<lang>.json` files.

## Same Keys in Every Language

```typescript
// scripts/check/i18n-keys.ts
/**
 * Check that every language file of every module holds the same keys.
 * Usage: bun scripts/check/i18n-keys.ts [root]   (exit 1 on any difference; read-only)
 *
 * A "translation folder" is any folder with a file named <lang>.json (en.json, pt-BR.json). The project's
 * languages are those found in all folders: a module that lacks one of them is a defect.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const LANG_FILE = /^[a-z]{2,3}(-[A-Za-z]{2,4})?\.json$/
const SKIP = new Set(['node_modules', '.next', '.git', 'dist', 'vendor', 'build', '.output'])

/** Every key of a JSON object as a dotted path. */
function flatten(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return [prefix]
  return Object.entries(value).flatMap(([key, child]) => flatten(child, prefix ? `${prefix}.${key}` : key))
}

/** Folders that hold language files, with their file names. */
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

Tested on a two-module, two-language app: clean run exits 0; a key removed from one `fr.json` prints
`modules/shop/src/i18n/fr.json: missing items` and exits 1. Run it before `next build`:

```json
{ "scripts": { "check:i18n": "bun scripts/check/i18n-keys.ts modules" } }
```

```yaml
# .github/workflows/ci.yml
jobs:
  validate:
    steps:
      - run: bun run check:i18n
```

Look in `scripts/` first: if the project already has this script, reuse it.

## ICU Syntax Validation

```typescript
import { IntlMessageFormat } from 'intl-messageformat'

function validateICU(message: string, locale: string) {
  try {
    new IntlMessageFormat(message, locale)
    return true
  } catch (error) {
    return false
  }
}
```

## Unused Keys Detection

```typescript
// scripts/check/i18n-unused.ts
import { readFileSync } from 'node:fs'
import { glob } from 'glob'
import shop from '../../modules/shop/src/i18n/en.json'

const files = await glob('modules/**/*.{ts,tsx}')
const content = files.map((f) => readFileSync(f, 'utf8')).join('')

function findUnused(obj: Record<string, unknown>, path = ''): string[] {
  const unused: string[] = []
  for (const key in obj) {
    const fullPath = path ? `${path}.${key}` : key
    const value = obj[key]
    if (typeof value === 'object' && value !== null) {
      unused.push(...findUnused(value as Record<string, unknown>, fullPath))
    } else if (!content.includes(`'${key}'`) && !content.includes(`"${key}"`)) {
      unused.push(fullPath)
    }
  }
  return unused
}

console.log(findUnused(shop))
```
