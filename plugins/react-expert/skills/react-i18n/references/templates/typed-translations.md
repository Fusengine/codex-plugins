# TypeScript Type-Safe Translations

Complete setup for type-safe translations with the i18next Selector API. The files are the ones of
[basic-setup.md](basic-setup.md): one JSON file per language in each module, namespace = module name.

---

## File Structure

```text
src/
├── i18next.d.ts                     # type extension, below (project level)
└── modules/
    ├── cores/i18n/
    │   ├── en.json, es.json         # shared text -> namespace "common"
    │   └── src/config/i18n.ts       # i18n configuration (basic-setup.md)
    └── auth/src/i18n/
        ├── en.json
        └── es.json
```

---

## Translation Files

### src/modules/cores/i18n/en.json

```json
{
  "app": {
    "name": "My App",
    "version": "Version {{version}}"
  },
  "greeting": "Hello, {{name}}!",
  "items": {
    "count_one": "{{count}} item",
    "count_other": "{{count}} items"
  },
  "actions": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete"
  }
}
```

### src/modules/auth/src/i18n/en.json

```json
{
  "login": {
    "title": "Sign In",
    "email": "Email address",
    "password": "Password",
    "submit": "Sign in",
    "forgot": "Forgot password?"
  },
  "register": {
    "title": "Create Account",
    "name": "Full name",
    "submit": "Sign up"
  },
  "errors": {
    "invalid": "Invalid email or password",
    "required": "This field is required"
  }
}
```

The `es.json` files hold the same keys: check with `scripts/check/i18n-keys.ts`
([../namespaces.md](../namespaces.md)).

---

## Type Definitions

Types come from the English files (the reference language). No separate `resources.ts` to keep in sync.

### src/i18next.d.ts

```typescript
import 'i18next'
import type common from '@/modules/cores/i18n/en.json'
import type auth from '@/modules/auth/src/i18n/en.json'

declare module 'i18next' {
  interface CustomTypeOptions {
    /** Selector API (i18next >= 25.4): `t($ => $.key)`, autocompletion and key checking. */
    enableSelector: true
    /** Namespace used when `useTranslation()` gets none. */
    defaultNS: 'common'
    /** One entry per module that owns a JSON file. */
    resources: { common: typeof common; auth: typeof auth }
  }
}
```

This file lists every module, so it sits at `src/` (like `main.tsx`), not in `modules/cores/`, which
must not import a feature. It only imports types.

---

## i18n Configuration

Use the configuration of [basic-setup.md](basic-setup.md) (`i18next-resources-to-backend` over
`import.meta.glob`). Nothing changes for typing.

---

## Usage with Selector API

The first namespace of `useTranslation` is the root of `$`: `common` by default (`defaultNS`), or the
one you pass. Only the other namespaces of an array are reached by name.

### Default namespace

```typescript
// fragment: typed keys need src/i18next.d.ts (the compiler check turns `declare module` into a local one); run in a real app
import { useTranslation } from 'react-i18next'

function HomePage() {
  const { t } = useTranslation() // root = common

  return (
    <div>
      <h1>{t($ => $.app.name)}</h1>
      <p>{t($ => $.greeting, { name: 'Alice' })}</p>
      <p>{t($ => $.items.count, { count: 5 })}</p>
    </div>
  )
}
```

`t($ => $.common.app.name)` compiles in some setups but returns the raw text `common.app.name` at
run time: do not prefix the root namespace.

### With Specific Namespace

```typescript
// fragment: typed keys need src/i18next.d.ts
function LoginPage() {
  const { t } = useTranslation('auth') // root = auth

  return (
    <form>
      <h1>{t($ => $.login.title)}</h1>
      <label>{t($ => $.login.email)}</label>
      <input type="email" />
      <label>{t($ => $.login.password)}</label>
      <input type="password" />
      <button type="submit">{t($ => $.login.submit)}</button>
      <a href="/forgot">{t($ => $.login.forgot)}</a>
    </form>
  )
}
```

### Cross-Namespace Access

```typescript
// fragment: typed keys need src/i18next.d.ts
function FormWithCommon() {
  const { t } = useTranslation(['auth', 'common']) // root = auth, common by name

  return (
    <form>
      <h1>{t($ => $.register.title)}</h1>
      <input placeholder={t($ => $.register.name)} />
      <div className="flex gap-2">
        <button type="submit">{t($ => $.common.actions.save)}</button>
        <button type="button">{t($ => $.common.actions.cancel)}</button>
      </div>
    </form>
  )
}
```

---

## Typed Custom Hooks

```typescript
import { useTranslation } from 'react-i18next'

/** Translations of the shared module. */
export function useCommonTranslation() {
  return useTranslation('common')
}

/** Translations of the auth module. */
export function useAuthTranslation() {
  return useTranslation('auth')
}
```

```typescript
function LoginForm() {
  const { t } = useAuthTranslation() // only auth keys

  return (
    <form>
      <h1>{t($ => $.login.title)}</h1>
      <button>{t($ => $.login.submit)}</button>
    </form>
  )
}
```

---

## With keyPrefix

The `const` type parameter keeps the literal (`'login'`), so `$` is typed on that branch; a plain
union (`'login' | 'register'`) makes `$.email` fail to compile.

```typescript
import { useTranslation } from 'react-i18next'

/** Translation hook with keyPrefix for DRY code. */
export function useFormTranslation<const F extends 'login' | 'register'>(formName: F) {
  return useTranslation('auth', { keyPrefix: formName })
}
```

```typescript
function LoginForm() {
  const { t } = useFormTranslation('login')

  return (
    <form>
      <h1>{t($ => $.title)}</h1> {/* auth.login.title */}
      <input placeholder={t($ => $.email)} />
      <input placeholder={t($ => $.password)} type="password" />
      <button>{t($ => $.submit)}</button>
    </form>
  )
}
```

---

## Trans Component

`Trans` is already typed by `CustomTypeOptions`; no wrapper needed:

```typescript
// fragment: typed keys need src/i18next.d.ts
import { Trans } from 'react-i18next'

<Trans ns="auth" i18nKey={($) => $.login.title} />
```

---

## Validation at Build Time

A wrong key fails `tsc`. A key missing from another language does not (types come from English):
run `scripts/check/i18n-keys.ts` before the build.

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "resolveJsonModule": true,
    "esModuleInterop": true
  }
}
```

---

## Benefits

| Benefit | Description |
|---------|-------------|
| **Autocompletion** | IDE suggests valid keys |
| **Type Checking** | Compiler catches typos |
| **Refactoring** | Rename keys safely |
| **Documentation** | Types serve as docs |
| **No Runtime Cost** | Types stripped at build |
