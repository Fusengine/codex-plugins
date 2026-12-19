---
name: blade-translations
description: Using translations in Blade templates
when-to-use: Translating UI text in views, Blade directives
keywords: blade, @lang, templates, views
priority: medium
related: localization.md
---

# Blade Translations

## Directives

### Basic Translation

```blade
{{ __('profile.title') }}
@lang('profile.title')
```

### With Replacements

```blade
{{ __('profile.hello', ['name' => $user->name]) }}
```

### Pluralization

```blade
{{ trans_choice('orders.items', $count) }}
```

## JSON Translations

The keys above live in the module's JSON files (`Resources/lang/<lang>.json`, see
[modules.md](modules.md)). Do not use the English sentence as the key
(`__('Welcome to our application')`): that puts visible text in the view.

## Best Practices

1. **Use `@lang`** for readability in templates
2. **Extract strings early** - No visible text in a view
3. **Prefix keys by module** - `orders.title`, `profile.hello`
4. **Never concatenate** - Use `:placeholder` replacements
