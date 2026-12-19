---
name: async-validation
description: Async validation with debouncing for API calls like username availability
when-to-use: Validating field values against API or database in real-time
keywords: onChangeAsync, onBlurAsync, asyncDebounceMs, signal, AbortController
priority: medium
requires: field-api.md
related: validation-zod.md, server-actions.md
---

# Async Validation

Official guide: https://tanstack.com/form/latest/docs/framework/react/guides/validation (section "Asynchronous Functional Validation").

## Rules

- Async validators are `onChangeAsync`, `onBlurAsync`, `onSubmitAsync` inside the `validators` prop of `form.Field` (or `useForm`).
- They receive `{ value, signal }` (plus `fieldApi` on a field) and return the error, or `undefined` when valid. They do not throw to report a validation error.
- The sync validator of the same cause (`onChange`) runs first; the async one runs only if it passed. Set `asyncAlways` on the field to run it regardless.
- `asyncDebounceMs` (field prop) delays the async validators that run while the user types or blurs; `onChangeAsyncDebounceMs` / `onBlurAsyncDebounceMs` override it per cause. On submit the debounce is skipped (0 ms).
- `signal` is an `AbortSignal` aborted when a newer validation starts: pass it to `fetch`.
- While it runs, `field.state.meta.isValidating` is `true`.

## Complete Example

```tsx
// components/UsernameField.tsx
'use client'

import { useForm } from '@tanstack/react-form'

/**
 * Username input that checks availability through an API route.
 *
 * @param onSave - Called with the username once it is free
 */
export function UsernameField({ onSave }: { onSave: (username: string) => void }) {
  const form = useForm({
    defaultValues: { username: '' },
    onSubmit: ({ value }) => onSave(value.username),
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <form.Field
        name="username"
        asyncDebounceMs={400}
        validators={{
          onChange: ({ value }) => (value.length < 3 ? 'At least 3 characters' : undefined),
          onChangeAsync: async ({ value, signal }) => {
            const res = await fetch(`/api/username/${encodeURIComponent(value)}`, { signal })
            const { available } = (await res.json()) as { available: boolean }
            return available ? undefined : 'Username already taken'
          },
        }}
      >
        {(field) => (
          <div>
            <label htmlFor={field.name}>Username</label>
            <input
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.isValidating && <p>Checking availability...</p>}
            {!field.state.meta.isValid && <p role="alert">{field.state.meta.errors.join(', ')}</p>}
          </div>
        )}
      </form.Field>
      <button type="submit">Save</button>
    </form>
  )
}
```

## Per-cause debounce

```tsx
// components/DebouncedEmailField.tsx
'use client'

import { useForm } from '@tanstack/react-form'

export function DebouncedEmailField({ isTaken }: { isTaken: (email: string) => Promise<boolean> }) {
  const form = useForm({ defaultValues: { email: '' } })

  return (
    <form.Field
      name="email"
      asyncDebounceMs={500}
      asyncAlways
      validators={{
        onChangeAsyncDebounceMs: 1500, // slower while typing
        onChangeAsync: async ({ value }) => ((await isTaken(value)) ? 'Email taken' : undefined),
        onBlurAsync: async ({ value }) => ((await isTaken(value)) ? 'Email taken' : undefined), // uses the 500 ms default
      }}
    >
      {(field) => (
        <input
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      )}
    </form.Field>
  )
}
```

## With a schema

An async rule can also be a Standard Schema, so the error is an issue object (read `.message`):

```tsx
// components/AgeField.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

export function AgeField({ currentAge }: { currentAge: () => Promise<number> }) {
  const form = useForm({ defaultValues: { age: 0 } })

  return (
    <form.Field
      name="age"
      validators={{
        onChange: z.number().gte(13, 'You must be 13'),
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: z.number().refine(async (value) => value >= (await currentAge()), {
          message: 'You can only increase the age',
        }),
      }}
    >
      {(field) => (
        <div>
          <input
            type="number"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.valueAsNumber)}
          />
          {field.state.meta.errors.map((error) => (
            <p key={error?.message}>{error?.message}</p>
          ))}
        </div>
      )}
    </form.Field>
  )
}
```

Async validation is advisory: the Server Action that writes the data must check again (see [server-validation.md](server-validation.md)).
