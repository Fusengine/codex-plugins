---
name: performance
description: Performance optimization patterns for TanStack Form
when-to-use: Optimizing large forms, reducing re-renders, improving UX
keywords: form.Subscribe, useSelector, TanStack Store, debounce, memoization
priority: low
requires: form-state.md
related: field-api.md
---

# Performance Optimization

The form state lives in a TanStack Store (`form.store`). `useForm` itself does not re-render the component on a keystroke: only `form.Field`, `form.Subscribe` and `useSelector` subscribers do, and each one only for the slice it selects.

## form.Subscribe for Selective Re-renders

Read values through a subscriber instead of `form.state` (a snapshot that never re-renders).

```tsx
// components/EmailPreview.tsx
'use client'

import { useForm } from '@tanstack/react-form'

export function EmailPreview() {
  const form = useForm({ defaultValues: { email: '', name: '' } })

  return (
    <>
      <form.Field name="email">
        {(field) => (
          <input
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>
      <form.Field name="name">
        {(field) => (
          <input
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>

      {/* Re-renders only when `email` changes, not when `name` changes */}
      <form.Subscribe selector={(state) => state.values.email}>
        {(email) => <div>{email}</div>}
      </form.Subscribe>
    </>
  )
}
```

## useSelector Hook Pattern

`useSelector` comes from TanStack Store (re-exported by `@tanstack/react-form`), not from Zustand. It compares the selection with `===`: select a primitive, or pass `compare` for an object or array.

```tsx
// components/Summary.tsx
'use client'

import { useForm, useSelector } from '@tanstack/react-form'

export function Summary() {
  const form = useForm({ defaultValues: { email: '', name: '' } })

  const email = useSelector(form.store, (state) => state.values.email) // primitive: stable

  // An array is a new object on every store change: add `compare` to keep it stable
  const [canSubmit, isDirty] = useSelector(
    form.store,
    (state) => [state.canSubmit, state.isDirty] as const,
    { compare: (a, b) => a[0] === b[0] && a[1] === b[1] },
  )

  return <p>{email} {String(canSubmit)} {String(isDirty)}</p>
}
```

`form.Subscribe` has no `compare` option: give it a primitive selector (or one `Subscribe` per value).

## Debouncing Async Validation

Do not hand-roll `debounce`: use the built-in prop (see [async-validation.md](async-validation.md)).

```tsx
// components/DebouncedField.tsx
'use client'

import { useForm } from '@tanstack/react-form'

export function DebouncedField({ emailExists }: { emailExists: (email: string) => Promise<boolean> }) {
  const form = useForm({ defaultValues: { email: '' } })

  return (
    <form.Field
      name="email"
      asyncDebounceMs={500}
      validators={{
        onChangeAsync: async ({ value }) => ((await emailExists(value)) ? 'Email taken' : undefined),
      }}
    >
      {(field) => (
        <input
          value={field.state.value}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      )}
    </form.Field>
  )
}
```

## Avoid Common Pitfalls

- Validating async on every keystroke without `asyncDebounceMs`
- Selecting a new object or array without `compare` (re-renders on every change)
- Subscribing to the whole state (`<form.Subscribe>` without `selector`)
- Rendering a big list of fields inside one `form.Field`: render each item in its own `form.Field`
- Keep selectors pure and cheap; compute derived values after the selection
