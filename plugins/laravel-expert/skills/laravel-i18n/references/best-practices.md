---
name: best-practices
description: Organization and patterns for large applications
when-to-use: Structuring translations for scalable apps, team workflows
keywords: organization, structure, naming, testing, large app
---

# i18n Best Practices

## Decision Tree

```
New project → one JSON file per language in each module (modules.md), whatever the size
Existing project with PHP arrays → keep them until the owner asks otherwise
Framework files (validation, auth, passwords, pagination) → PHP, always
```

## File Organization

One module = one `Resources/lang/<lang>.json` per language. Several features in a module share its
file and are told apart by the key (`orders.list.title`, `orders.create.title`). Text used by two or
more modules goes in the shared module's file, keys prefixed `common.`.

## Key Naming Convention

JSON keys are flat (no nesting) and one list for the whole app, so the module prefix is what avoids
collisions.

| Pattern | Example |
|---------|---------|
| `{module}.{feature}.{element}` | `products.list.title` |
| `common.{element}` | `common.save` |

## Recommended Structure

```
FuseCore/                        # with modules
├── Core/Resources/lang/{en,fr}.json       # common.*
├── Orders/Resources/lang/{en,fr}.json     # orders.*
└── Profile/Resources/lang/{en,fr}.json    # profile.*
lang/{en,fr}.json                          # without modules: the one module
lang/{en,fr}/validation.php                # framework files only
```

## Key Naming Rules

| DO | DON'T |
|----|-------|
| `products.create.title` | `create_product_title` |
| `auth.login.error.invalid` | `invalid_login_error` |
| `common.save` | `save_btn` |
| `orders.title` | `Orders` (English sentence as key) |

## Placeholder Rules

| DO | DON'T |
|----|-------|
| `Welcome, :name` | `Welcome, ' . $name` |
| `:count items selected` | `$count . ' items selected'` |
| `:attribute is required` | `The field is required` |

## Locale Enum Pattern

| Benefit | Implementation |
|---------|----------------|
| Type safety | `Locale::ES` instead of `'es'` |
| Autocomplete | IDE support |
| Validation | `Locale::tryFrom($value)` |
| Labels | `$locale->label()` |

## Testing Translations

| Test Type | Purpose |
|-----------|---------|
| Key existence | All keys exist in all locales (`scripts/check/i18n-keys.ts`, modules.md) |
| Placeholder consistency | Same placeholders across locales |
| Missing translations | Log missing keys in dev |

## Missing Key Handling

| Environment | Strategy |
|-------------|----------|
| Development | Log warning |
| Production | Return key, alert team |

## Cache Strategy

| Command | When |
|---------|------|
| `php artisan config:cache` | Production deploy |
| `php artisan config:clear` | After adding translations |

## Tools & Packages

| Tool | Purpose |
|------|---------|
| `barryvdh/laravel-translation-manager` | Web UI for translations |
| `mcamara/laravel-localization` | URL-based routing |
| Phrase, Lokalise, Crowdin | Translation management SaaS |

## API Translations

| Pattern | Use Case |
|---------|----------|
| `/api/translations/{locale}` | SPA frontend |
| Response headers | Locale info |
| JSON files | Frontend consumption |

## Team Workflow

| Step | Action |
|------|--------|
| 1 | Developer adds keys in base locale |
| 2 | Export to translation platform |
| 3 | Translators work in platform |
| 4 | Import back to codebase |
| 5 | PR review for consistency |

## Performance Tips

| Tip | Reason |
|-----|--------|
| Use config:cache in production | Faster locale loading |
| Avoid DB translations | I/O overhead |
| Cache NumberFormatter | Expensive to create |
| Keep text in JSON, one file per language per module | Only the current language is read |

→ **See template**: [LocaleServiceProvider.php.md](templates/LocaleServiceProvider.php.md)
