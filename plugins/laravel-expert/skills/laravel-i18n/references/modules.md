---
name: modules
description: Translations as JSON, one file per language in each module, merged by loadJsonTranslationsFrom
when-to-use: any translated Laravel app, modular or not
keywords: json translations, loadJsonTranslationsFrom, modules, flat keys, collisions
---

# Translations: JSON per Module

Visible text never sits in the code. Each module owns one JSON file per language, next to its code;
text shared by several modules lives in the shared module. Every language file holds the same keys.
The languages are the project's (`en`, `fr` below).

Only Laravel's own framework files stay PHP arrays: `validation.php`, `auth.php`, `passwords.php`,
`pagination.php` (from `php artisan lang:publish`). An existing project keeps its PHP arrays until
its owner asks otherwise.

A new project with modules is FuseCore (rule `04-solid-dry-rules`); one without modules keeps `lang/`:

```text
FuseCore/                          # with modules
├── Core/Resources/lang/           # shared text
│   ├── en.json
│   └── fr.json
├── Orders/Resources/lang/
│   ├── en.json
│   └── fr.json
└── Profile/Resources/lang/
    ├── en.json
    └── fr.json
lang/en.json, lang/fr.json         # without modules: the project is its one module
```

## Files: Flat Keys, Prefixed by Module

JSON translations are one flat list for the whole app: two modules that define the same key collide,
and the one registered last wins. Prefix every key with its module (`orders.title`), and the shared
module with `common.`. A dotted key works in a JSON file: Laravel looks it up in the JSON lines
before it tries a PHP group file.

```json
// FuseCore/Orders/Resources/lang/en.json
{
    "orders.title": "Orders",
    "orders.count": "You have :count orders",
    "orders.items": "{0} No orders|{1} One order|[2,*] :count orders"
}
```

```json
// FuseCore/Orders/Resources/lang/fr.json  (same keys)
{
    "orders.title": "Commandes",
    "orders.count": "Vous avez :count commandes",
    "orders.items": "{0} Aucune commande|{1} Une commande|[2,*] :count commandes"
}
```

## Register the Folders

`loadJsonTranslationsFrom($directory)` adds a folder; Laravel reads `<locale>.json` from it, for the
current language only. One provider registers every module (no module is named):

```php
<?php

declare(strict_types=1);

namespace FuseCore\Core\App\Providers;

use Illuminate\Support\ServiceProvider;

/**
 * Registers the `Resources/lang/<lang>.json` folder of every module.
 * Laravel merges all registered JSON files of the current language into one flat list.
 */
final class ModuleTranslationsServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        foreach (glob(base_path('FuseCore/*/Resources/lang'), GLOB_ONLYDIR) ?: [] as $directory) {
            $this->loadJsonTranslationsFrom($directory);
        }
    }
}
```

Add it to `bootstrap/providers.php` (the `FuseCore\` namespace maps to `FuseCore/` in `composer.json`).
Without modules there is nothing to register: Laravel reads `lang/<lang>.json` itself. Or register
each module from its own provider, `FuseCore/Orders/App/Providers/OrdersServiceProvider.php`: the
module root is two folders up, so
`$this->loadJsonTranslationsFrom(__DIR__.'/../../Resources/lang')`. `__DIR__.'/Resources/lang'` points
at `App/Providers/Resources/lang`, which does not exist, and every key then shows raw. Both ways were
run in a Laravel 13 app with three modules.
An existing project already laid out with `app/Modules/` keeps it.

## Use

```php
__('orders.title');                                  // Orders / Commandes
__('orders.count', ['count' => 3]);                  // You have 3 orders
trans_choice('orders.items', 5);                     // 5 orders
__('validation.required');                           // framework PHP file, unchanged
```

`__('missing.key')` returns the key itself. Precedence when a key exists twice: the files of
`lang/` override the module files, and among modules the folder registered last wins (alphabetical
with the glob above).

## Same Keys in Every Language

Keep this small script in the project's `scripts/check/` (look there first, reuse it if it exists;
needs Bun, or Node 24+ which runs TypeScript directly):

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

Run `bun scripts/check/i18n-keys.ts app` before a deploy. Types do not exist for PHP keys, so this
check is the only guard against a key missing from one language.
