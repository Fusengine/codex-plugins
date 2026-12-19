---
name: localization
description: Laravel localization concepts and configuration
when-to-use: Setting up i18n, configuring locales, understanding translation system
keywords: i18n, localization, locale, translation, language
priority: high
related: pluralization.md, blade-translations.md
---

# Laravel Localization

## Overview

Laravel provides convenient translation features with support for PHP files and JSON-based translations.

## File Structure

Application text is JSON, one file per language in each module ([modules.md](modules.md)). `lang/`
keeps Laravel's own framework files, and (for an existing project) its older PHP arrays:

```text
FuseCore/Orders/Resources/lang/
├── en.json               # "orders.title": "Orders"
└── fr.json
lang/                     # php artisan lang:publish
├── en/validation.php     # framework files stay PHP
└── fr/validation.php
```

## Configuration

Set default and fallback locales in `config/app.php`:

```php
'locale' => env('APP_LOCALE', 'en'),
'fallback_locale' => env('APP_FALLBACK_LOCALE', 'en'),
```

## Setup Command

```bash
php artisan lang:publish
```

Creates `lang/` directory with default language files.

## Translation Helpers

| Helper | Usage |
|--------|-------|
| `__('key')` | Basic translation |
| `__('key', ['name' => 'value'])` | With replacements |
| `trans('key')` | Alias for `__()` |
| `trans_choice('key', count)` | Pluralization |
| `@lang('key')` | Blade directive |

## PHP vs JSON Files

| Feature | JSON Files (default) | PHP Files |
|---------|----------------------|-----------|
| Keys | Flat, prefixed by module (`orders.title`) | Short (`messages.welcome`), nested |
| Used for | All application text | Framework files, existing projects |
| Namespace | The key prefix | The file name (group) |
| Registration | `loadJsonTranslationsFrom()` per module | `lang/` |

## Runtime Locale

```php
use Illuminate\Support\Facades\App;

App::setLocale('es');           // Set locale
$locale = App::currentLocale(); // Get current
App::isLocale('es');            // Check locale
```

See templates for complete implementation examples.
