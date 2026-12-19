---
name: namespaces
description: Organize translations into multiple files - code splitting, lazy loading, team organization
when-to-use: large apps, feature-based organization, lazy loading, team workflows
keywords: namespaces, code splitting, organization, lazy loading, modules
priority: high
related: lazy-loading.md, templates/lazy-loading-routes.md
---

# Namespaces Organization

## What are Namespaces

**Split translations into separate files per feature/domain.**

### Purpose
- Organize translations by feature
- Enable code splitting
- Improve team workflows
- Reduce initial bundle size

### When to Use
- Apps with multiple features
- Large translation files
- Team-based development
- Performance optimization

### Key Points
- One JSON file per namespace
- Load on-demand with lazy loading
- Set `defaultNS` for convenience
- Use `fallbackNS` for shared keys

---

## Namespace Loading

**Control when namespaces are loaded.**

### Purpose
- Optimize initial load time
- Load translations with route
- Pre-fetch anticipated namespaces

### When to Use
- Route-based apps
- Performance-critical apps
- Large translation sets

### Key Points
- `ns` option in init for pre-loaded
- `useTranslation(ns)` triggers load
- `i18n.loadNamespaces()` for programmatic
- Suspense handles loading states

---

## Namespace Access

**Reference keys from specific namespaces.**

### Purpose
- Access keys from non-default namespace
- Combine keys from multiple namespaces
- Override default namespace

### When to Use
- Cross-feature components
- Shared + feature-specific translations
- Explicit namespace control

### Key Points
- `t('namespace:key')` explicit syntax
- First namespace in array is default
- Fallback to `fallbackNS` if key missing
- Works with Selector API

---

## Fallback Namespace

**Share common translations across namespaces.**

### Purpose
- Avoid duplicating common keys
- Centralize shared UI strings
- Reduce translation maintenance

### When to Use
- Common actions (save, cancel, delete)
- Shared UI elements
- App-wide terminology

### Key Points
- Set `fallbackNS: 'common'` in config
- Missing keys fallback to common
- Reduces translation file duplication
- Works with all namespaces

---

## Recommended Structure

A namespace is a module. Its text lives in that module, one JSON file per language, next to its code;
the shared module holds `common`.

| Namespace | File | Content |
|-----------|------|---------|
| `common` | `src/modules/cores/i18n/<lang>.json` | Buttons, labels, navigation, status |
| `auth` | `src/modules/auth/src/i18n/<lang>.json` | Login, register, password reset |
| `dashboard` | `src/modules/dashboard/src/i18n/<lang>.json` | Metrics, charts, reports |
| `settings` | `src/modules/settings/src/i18n/<lang>.json` | User preferences, configuration |

Every language file of a module holds the same keys. Check it with the small script below, kept in
the project's `scripts/check/` (look there first; create it only if missing):

```typescript
// scripts/check/i18n-keys.ts
// Usage: bun scripts/check/i18n-keys.ts [root]   (exit 1 on any difference; read-only)
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const LANG_FILE = /^[a-z]{2,3}(-[A-Za-z]{2,4})?\.json$/
const SKIP = new Set(['node_modules', '.git', 'dist', 'vendor', 'build'])

/** i18next plural forms differ per language (Polish needs _few and _many): compare the base key. */
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/

/** Every key of a JSON object as a dotted path, without its plural suffix. */
function flatten(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return [prefix.replace(PLURAL_SUFFIX, '')]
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

Run it before the build (`"check:i18n": "bun scripts/check/i18n-keys.ts src"`). A planned
language has no fallback, so a missing key shows the key itself: this check keeps the files complete. Plural suffixes (`_one`, `_few`, `_many`...) are ignored: a language needs only its own forms.

---

→ See `templates/lazy-loading-routes.md` for route-based namespace loading
