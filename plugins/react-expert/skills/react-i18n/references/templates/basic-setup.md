# Basic i18n Setup

Complete setup for react-i18next with React 19, TypeScript, and Suspense.

---

## Installation

```bash
npm install i18next react-i18next i18next-resources-to-backend i18next-browser-languagedetector
```

Visible text never sits in the code: one JSON file per language in each module, same keys in every
language, shared text in the shared module. The languages are the project's (`en`, `es` below).
Vite bundles the files (`import.meta.glob`), so there is no `public/locales/` and no HTTP backend:
each file is its own chunk and only the current language is downloaded.

---

## File Structure

```text
src/
├── i18next.d.ts                      # typed keys (typed-translations.md)
├── main.tsx
└── modules/
    ├── cores/i18n/
    │   ├── en.json, es.json          # shared text -> namespace "common"
    │   └── src/config/i18n.ts        # configuration, below
    └── shop/src/i18n/                # one <lang>.json per module
        ├── en.json
        └── es.json
```

The namespace is the module folder (`shop`), so two modules can use the same key without collision.

---

## Configuration

### src/modules/cores/i18n/src/config/i18n.ts

```typescript
// fragment: needs the vite/client types (import.meta.glob, import.meta.env); run in a Vite app
import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import resourcesToBackend from 'i18next-resources-to-backend'
import { initReactI18next } from 'react-i18next'

const isDev = import.meta.env.DEV

/** The project's languages. Add one here and one `<lang>.json` per module. The first is the default. */
export const LANGUAGES = ['en', 'es'] as const
const DEFAULT_LANGUAGE = LANGUAGES[0]

/** Every module file, found at build time. Each one becomes its own lazy chunk. */
const files = import.meta.glob<object>(
  ['/src/modules/*/src/i18n/*.json', '/src/modules/cores/i18n/*.json'],
  { import: 'default' },
)

/** `<namespace>/<lang>` -> loader. Namespace = module folder; the shared module is `common`. */
const loaders = new Map<string, () => Promise<object>>()
for (const [path, load] of Object.entries(files)) {
  const match = /modules\/([^/]+)\/(?:src\/)?i18n\/([^/]+)\.json$/.exec(path)
  if (match) loaders.set(`${match[1] === 'cores' ? 'common' : match[1]}/${match[2]}`, load)
}

/**
 * Initialize i18next with React 19 support.
 */
i18n
  .use(resourcesToBackend((lng: string, ns: string) => loaders.get(`${ns}/${lng}`)?.() ?? Promise.reject(new Error(`No ${ns}/${lng}.json`))))
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    supportedLngs: LANGUAGES,
    // A planned language (es, or es-MX): no fallback, so only its files are downloaded.
    // Any other language: the default one. The detector calls this with no code (`code = ''`).
    // scripts/check/i18n-keys.ts keeps every file complete. A fixed 'en' would also download
    // the English files of each module for every Spanish visitor.
    fallbackLng: (code = '') => ((LANGUAGES as readonly string[]).includes(code.split('-')[0]) ? [] : [DEFAULT_LANGUAGE]),

    // Namespaces
    defaultNS: 'common',
    ns: ['common'],

    // Debug in development
    debug: isDev,

    // Interpolation
    interpolation: {
      escapeValue: false, // React escapes by default
    },

    // Language detection
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },

    // React 19 options
    react: {
      useSuspense: true,
      bindI18n: 'languageChanged loaded',
      bindI18nStore: 'added removed',
    },
  })

export default i18n
```

A module's namespace loads when a component calls `useTranslation('shop')` (Suspense shows the
fallback until its file arrives). The glob needs Vite; with another bundler, list the files by hand.

The language detector is the library's own `i18next-browser-languagedetector`, run in a Vite app
(en and fr planned): a first visit in French (`fr-FR`) shows French and downloads only the `fr`
files, a browser in German (`de-DE`) shows the default language and downloads only the `en` files.
Without the `code = ''` default the detector calls `fallbackLng` with no argument and the app stays on
the Suspense fallback.

---

## Translation Files

### src/modules/cores/i18n/en.json

```json
{
  "app": {
    "name": "My Application",
    "tagline": "Build amazing things"
  },
  "nav": {
    "home": "Home",
    "about": "About",
    "contact": "Contact",
    "settings": "Settings"
  },
  "actions": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "submit": "Submit",
    "loading": "Loading..."
  },
  "messages": {
    "welcome": "Welcome, {{name}}!",
    "success": "Operation completed successfully",
    "error": "An error occurred. Please try again."
  },
  "items": {
    "count_one": "{{count}} item",
    "count_other": "{{count}} items",
    "count_zero": "No items"
  }
}
```

### src/modules/cores/i18n/es.json (same keys)

```json
{
  "app": {
    "name": "Mi Aplicación",
    "tagline": "Crea cosas increíbles"
  },
  "nav": {
    "home": "Inicio",
    "about": "Acerca de",
    "contact": "Contacto",
    "settings": "Configuración"
  },
  "actions": {
    "save": "Guardar",
    "cancel": "Cancelar",
    "delete": "Eliminar",
    "edit": "Editar",
    "submit": "Enviar",
    "loading": "Cargando..."
  },
  "messages": {
    "welcome": "¡Bienvenido, {{name}}!",
    "success": "Operación completada con éxito",
    "error": "Se produjo un error. Inténtalo de nuevo."
  },
  "items": {
    "count_one": "{{count}} elemento",
    "count_other": "{{count}} elementos",
    "count_zero": "Ningún elemento"
  }
}
```

---

## App Entry Point

### src/main.tsx

```typescript
import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './modules/cores/i18n/src/config/i18n' // Initialize i18n before app
import App from './App'
import './index.css'

/**
 * Loading fallback component.
 */
function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<LoadingFallback />}>
      <App />
    </Suspense>
  </StrictMode>
)
```

---

## Basic Usage

### src/App.tsx

```typescript
import { useTranslation } from 'react-i18next'

/**
 * Main application component.
 */
export default function App() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4">
          <h1 className="text-3xl font-bold text-gray-900">
            {t('app.name')}
          </h1>
          <p className="text-gray-600">{t('app.tagline')}</p>
        </div>
      </header>

      <nav className="bg-gray-100 border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-4 py-3">
            <a href="/" className="text-gray-700 hover:text-gray-900">
              {t('nav.home')}
            </a>
            <a href="/about" className="text-gray-700 hover:text-gray-900">
              {t('nav.about')}
            </a>
            <a href="/contact" className="text-gray-700 hover:text-gray-900">
              {t('nav.contact')}
            </a>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 px-4">
        <p className="text-lg">
          {t('messages.welcome', { name: 'User' })}
        </p>

        <div className="mt-4 space-x-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded">
            {t('actions.save')}
          </button>
          <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded">
            {t('actions.cancel')}
          </button>
        </div>

        <div className="mt-4">
          <p>{t('items.count', { count: 0 })}</p>
          <p>{t('items.count', { count: 1 })}</p>
          <p>{t('items.count', { count: 5 })}</p>
        </div>
      </main>
    </div>
  )
}
```

---

## A Module Component

```typescript
// src/modules/shop/components/ShopList.tsx
import { useTranslation } from 'react-i18next'

/** Shop block: its text comes from `src/modules/shop/src/i18n/<lang>.json`. */
export function ShopList({ count }: { count: number }) {
  const { t } = useTranslation('shop') // namespace = module name
  return (
    <section>
      <h2>{t('title')}</h2>
      <p>{t('items', { count })}</p>
    </section>
  )
}
```

```json
// src/modules/shop/src/i18n/en.json
{ "title": "Our shop", "items_one": "{{count}} item", "items_other": "{{count}} items" }
```

---

## Verification

Run the app and verify:

1. ✅ App loads without errors
2. ✅ English text displays by default
3. ✅ Language detected from browser/localStorage
4. ✅ Pluralization works (0 items, 1 item, 5 items)
5. ✅ Interpolation works (Welcome, User!)

---

## Next Steps

- Add `LanguageSwitcher` component → `templates/language-switcher.md`
- Add TypeScript types → `templates/typed-translations.md`
- Add more namespaces → `references/namespaces.md`
