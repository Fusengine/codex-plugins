---
name: react-i18n
description: Use when implementing translations in a React app (not Next.js) with react-i18next — useTranslation, namespaces, pluralization, Suspense.
---

<objective>
Implements react-i18next in a React 19 app (Vite/CRA, not Next.js): `useTranslation()` hook usage, the TypeScript Selector API (i18next ≥25.4) for type-safe translation keys, namespace organization for code splitting, pluralization with ICU MessageFormat, interpolation (variables, dates, numbers, currency), lazy-loaded translations, and browser/URL/cookie language detection.

Also covers React 19 Suspense integration, the `Trans` component for JSX inside translations, RTL language support, fallback strategies for missing keys, and unit-testing i18n setups. This skill is explicitly for React apps without Next.js — for Next.js App Router i18n use nextjs-i18n, and for Astro use astro-i18n.
</objective>

# react-i18next for React 19

## Agent Workflow (mandatory)

Before any implementation, spawn 2 agents in parallel, one `spawn_agent` call each, plus one MCP tool call:

1. **explore-codebase** - Analyze existing i18n setup and translation patterns
2. **research-expert** - Verify latest react-i18next/i18next docs via Context7/Exa
3. **mcp__context7__query-docs** - Check TypeScript Selector API and React 19 Suspense patterns

After implementation, run **sniper** for validation.

---

## SOLID Principles (mandatory)

**Apply the SOLID principles from the `solid-react` skill.**

→ See `../solid-react/SKILL.md` for complete rules

**Key Rules:**
- Source files stay within `FUSE_SOLID_MAX_LINES` and split by responsibility when cohesion drops
- Interfaces in `modules/[feature]/src/interfaces/`
- JSDoc mandatory on all exports
- No business logic in components

---

## Core Hooks

| Hook | Purpose | Guide |
|------|---------|-------|
| `useTranslation()` | Access translations and i18n instance | `references/i18next-basics.md` |
| `useTranslation(ns)` | Load specific namespace | `references/namespaces.md` |
| `useTranslation([ns])` | Load multiple namespaces | `references/namespaces.md` |

→ See `references/i18next-basics.md` for detailed usage

---

## Key Packages

| Package | Purpose | Size |
|---------|---------|------|
| `i18next` | Core library | ~40KB |
| `react-i18next` | React bindings | ~12KB |
| `i18next-resources-to-backend` | Lazy loading of the bundled JSON files (Vite `import.meta.glob`) | ~1KB |
| `i18next-browser-languagedetector` | Auto-detection | ~8KB |

Current majors (verified 2026-12-12): `i18next` 27.x and `react-i18next` 18.x (peer `i18next >= 27.0.1`, React >= 18, Node >= 22). Keep `i18next >= 26.3.4` at minimum: earlier versions are affected by GHSA-6jcc-5g8w-32mx (`addResourceBundle` with `overwrite: true` can corrupt built-in objects, denial of service).

i18next 27 breaking changes to check when upgrading (migration guide: https://www.i18next.com/misc/migration-guide): `fallbackLng` now defaults to `false` (always set it), `returnEmptyString` defaults to `false`, `strictInterpolationChecks` is `true` for typed resources (`t()` needs its options for `{{variables}}`), `compatibilityJSON` is removed.

---

## Key Features

### TypeScript Selector API (i18next ≥25.4)
Type-safe translations with autocompletion.
→ See `references/typescript-types.md`

### Namespaces
Organize translations by feature for code splitting.
→ See `references/namespaces.md`

### Pluralization
Count-based rules with ICU MessageFormat support.
→ See `references/pluralization.md`

### Interpolation
Variables, dates, numbers, and currency formatting.
→ See `references/interpolation.md`

### Lazy Loading
Load translations on-demand per route.
→ See `references/lazy-loading.md`

### Language Detection
Auto-detect from browser, URL, cookie, localStorage.
→ See `references/language-detection.md`

### React 19 Integration
Suspense, useTransition, Concurrent Rendering.
→ See `references/react-19-integration.md`

### Trans Component
JSX elements inside translations.
→ See `references/trans-component.md`

### Testing
Mock i18n for unit tests.
→ See `references/testing.md`

### RTL Support
Right-to-left languages (Arabic, Hebrew).
→ See `references/rtl-support.md`

### Fallback Strategies
Handle missing keys gracefully.
→ See `references/fallback-strategies.md`

---

## Templates

| Template | Use Case |
|----------|----------|
| `templates/basic-setup.md` | Configuration with React 19 |
| `templates/language-switcher.md` | Dropdown component |
| `templates/typed-translations.md` | TypeScript Selector API |
| `templates/form-validation-i18n.md` | Translated form errors |
| `templates/lazy-loading-routes.md` | Per-route loading |
| `templates/date-number-formatter.md` | Intl formatting |
| `templates/plural-interpolation.md` | Count-based messages |
| `templates/trans-component-examples.md` | JSX in translations |
| `templates/testing-i18n.md` | Unit test setup |

---

## Modular Architecture (SOLID)

Visible text never sits in the code: one JSON file per language in each module, same keys in every
language, shared text in the shared module. The languages are the project's (`en`, `es` below). An
existing project that keeps `public/locales/<lang>/<ns>.json` keeps it until its owner asks otherwise.

```text
src/
├── i18next.d.ts                     # typed keys, one entry per module
├── main.tsx
└── modules/
    ├── cores/i18n/
    │   ├── en.json, es.json         # shared text -> namespace "common"
    │   ├── src/
    │   │   ├── interfaces/i18n.interface.ts
    │   │   ├── hooks/useLanguage.ts
    │   │   └── config/i18n.ts       # glob + i18next-resources-to-backend (templates/basic-setup.md)
    │   └── components/LanguageSwitcher.tsx
    └── shop/src/i18n/               # one folder per module: <lang>.json
        ├── en.json
        └── es.json
```

Namespace = module name. Check that every language holds the same keys with
`scripts/check/i18n-keys.ts` (`references/namespaces.md`).

---

## Best Practices

1. **Suspense**: Wrap app with `<Suspense>` for loading states
2. **Namespaces**: One namespace per feature/module
3. **TypeScript**: Use Selector API for type-safe keys
4. **Lazy Loading**: Load namespaces on-demand
5. **Detection**: Configure language detection order
6. **Fallback**: a function that returns `[]` for a planned language and the default language otherwise (`templates/basic-setup.md`): one language downloaded, no raw keys for an unplanned browser language. Run the key check

---

## Forbidden (Anti-Patterns)

- ❌ Hardcoded strings (visible text in the code, `.ts`/`.tsx` catalogues) → `t('key')` with the module's JSON files
- ❌ No Suspense → causes loading flicker
- ❌ All translations in one file → one JSON file per language in each module
- ❌ No fallback decision → set `fallbackLng` explicitly
- ❌ String concatenation → use interpolation `{{var}}`
- ❌ Manual language state → use `i18n.changeLanguage()`
