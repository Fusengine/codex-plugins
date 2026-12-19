---
name: laravel-i18n
description: Use when implementing Laravel translations — __(), trans_choice(), lang files, pluralization, locale middleware, or formatting.
---

<objective>
Covers Laravel localization: PHP vs JSON translation files, pluralization
rules, Blade translation helpers, locale-detection middleware, date/number/
currency formatting, vendor package translations, and organizing
translations for large apps. Includes queue-safe locale propagation via
Context::add() in Laravel 13.
</objective>

# Laravel Internationalization

## Agent Workflow (mandatory)

Before any implementation, spawn 2 agents in parallel, one `spawn_agent` call each, plus one MCP tool call:

1. **explore-codebase** - Check existing translation patterns
2. **research-expert** - Verify Laravel i18n best practices via Context7
3. **mcp__context7__query-docs** - Check Laravel localization documentation

After implementation, run **sniper** for validation.

---

## Overview

Visible text is JSON: one `<lang>.json` per language in each module (`Resources/lang/`), flat keys
prefixed by the module (`orders.title`), the same keys in every language, shared text in the shared
module. Only Laravel's own framework files (`validation.php`, `auth.php`...) stay PHP. An existing
project keeps its PHP arrays until its owner asks otherwise. Setup, provider and key check:
[modules.md](references/modules.md).

| Feature | JSON (default) | PHP Files (framework files, existing projects) |
|---------|----------------|-----------------------------------------------|
| Keys | Flat, prefixed `orders.title` | Short with nesting (`messages.welcome`) |
| Where | One file per language in each module | `lang/<lang>/<group>.php` |
| Collisions | Prefix by module, last registered wins | One file per group |

---

## Critical Rules

1. **Never concatenate strings** - Use `:placeholder` replacements
2. **Always handle zero** in pluralization
3. **Prefix keys by module** - `orders.title`, `orders.save`: JSON keys are one flat list for the app
4. **No visible text in code or views** - every string is a key in the module's JSON files
5. **Validate locales** - Use enum or whitelist

---

## Decision Guide

```
Translation task?
├── Basic string → __('orders.title')  (key from the module's JSON)
├── With variables → __('key', ['name' => $value])
├── Pluralization → trans_choice('key', $count)
├── In Blade → @lang('key') or {{ __('key') }}
├── Locale detection → Middleware
├── Format date/money → LocalizationService
└── Package strings → trans('package::key')
```

---

## Reference Guide

### Concepts (Why & Architecture)

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **JSON per module** | [modules.md](references/modules.md) | Where the text lives, provider, key check |
| **Setup** | [localization.md](references/localization.md) | Initial configuration |
| **Pluralization** | [pluralization.md](references/pluralization.md) | Count-based translations |
| **Blade** | [blade-translations.md](references/blade-translations.md) | View translations |
| **Middleware** | [middleware.md](references/middleware.md) | Locale detection |
| **Formatting** | [formatting.md](references/formatting.md) | Date/number/currency |
| **Packages** | [packages.md](references/packages.md) | Vendor translations |
| **Best Practices** | [best-practices.md](references/best-practices.md) | Large app organization |

### Templates (Complete Code)

| Template | When to Use |
|----------|-------------|
| [SetLocaleMiddleware.php.md](references/templates/SetLocaleMiddleware.php.md) | URL/session locale detection |
| [lang-files.md](references/templates/lang-files.md) | Translation file examples |
| [LocaleServiceProvider.php.md](references/templates/LocaleServiceProvider.php.md) | Centralized localization service |
| [LocaleRoutes.php.md](references/templates/LocaleRoutes.php.md) | URL prefix locale routing |

---

## Quick Reference

```php
// Basic translation (orders/Resources/lang/en.json: "orders.title": "Orders")
__('orders.title')

// With replacement ("profile.hello": "Hello :name")
__('profile.hello', ['name' => 'John'])

// Pluralization ("orders.items": "{0} No orders|{1} One order|[2,*] :count orders")
trans_choice('orders.items', $count)

// Runtime locale
App::setLocale('es');
App::currentLocale();  // 'es'
```

---

## Best Practices

### DO
- Use `:placeholder` for dynamic values
- Handle zero case in pluralization
- Keep text in the module's JSON files, keys prefixed by module
- Use Locale enum for type safety
- Set Carbon locale in middleware

### DON'T
- Concatenate translated strings
- Hardcode visible text in views or code, or keep a PHP array catalogue in a new project
- Accept any locale without validation
- Create DB-based translations (use files)

---

## Laravel 13 Notes

The localization API (`__()`, `trans_choice()`, `App::setLocale()`) is **unchanged in Laravel 13**. Specific points:

- `Context::add('locale', $locale)` propagates the locale into queued jobs (fixes the L12 bug where the locale was lost in ShouldQueue jobs)
- `cache.serializable_classes` (default `false` in L13): list your `Locale` objects if you cache them
- `SetLocale` middleware: compatible with the new `PreventRequestForgery` middleware from [[laravel-auth]]

```php
// app/Jobs/SendNotification.php
public function handle(): void
{
    App::setLocale(Context::get('locale', 'en'));
    Notification::send($this->user, new OrderShipped());
}
```
