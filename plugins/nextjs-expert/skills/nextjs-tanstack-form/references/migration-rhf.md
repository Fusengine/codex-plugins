---
name: migration-rhf
description: Migration guide from React Hook Form to TanStack Form
when-to-use: Migrating existing RHF forms to TanStack Form
keywords: react-hook-form, migration, useForm, register, Controller
priority: low
requires: basic-usage.md
related: validation-zod.md
---

# Migration from React Hook Form to TanStack Form

## API Differences

### Register vs Field Component

React Hook Form spreads `register('email')` on the input. TanStack Form has no `register`: the control is rendered inside `<form.Field>` and bound by hand.

```tsx
// components/EmailInput.tsx
'use client'

import { useForm } from '@tanstack/react-form'

// RHF:      const { register } = useForm();  <input {...register('email')} />
export function EmailInput() {
  const form = useForm({ defaultValues: { email: '' } })

  return (
    <form.Field name="email">
      {(field) => (
        <input
          name={field.name}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      )}
    </form.Field>
  )
}
```

### Form State Access

| React Hook Form | TanStack Form |
|-----------------|---------------|
| `watch('email')` | `useSelector(form.store, (s) => s.values.email)` or `<form.Subscribe selector={(s) => s.values.email}>` |
| `getValues('email')` | `form.getFieldValue('email')` (snapshot, no re-render) |
| `formState.errors.email` | `field.state.meta.errors` inside `<form.Field>` |
| `formState.isDirty` / `isSubmitting` / `isValid` | `state.isDirty` / `state.isSubmitting` / `state.isValid` through `form.Subscribe` |
| `setValue('email', v)` | `form.setFieldValue('email', v)` |
| `reset()` | `form.reset()` |
| `handleSubmit(onValid)` | `useForm({ onSubmit })` + `form.handleSubmit()` |
| `Controller` | `form.Field` (already controlled) |
| `useFieldArray` | `<form.Field name="items" mode="array">` with `pushValue` / `removeValue` (see [array-fields.md](array-fields.md)) |

```tsx
// components/WatchedEmail.tsx
'use client'

import { useForm, useSelector } from '@tanstack/react-form'

export function WatchedEmail() {
  const form = useForm({ defaultValues: { email: '' } })

  const email = useSelector(form.store, (state) => state.values.email) // RHF: watch('email')
  const isDirty = useSelector(form.store, (state) => state.isDirty) // RHF: formState.isDirty

  return <p>{email} {String(isDirty)}</p>
}
```

## Validation Comparison

### RHF with Zod

```text
// React Hook Form, shown for comparison only (not TanStack Form)
const form = useForm({
  resolver: zodResolver(schema),
  mode: 'onChange',
})
```

### TanStack with Zod

No resolver: pass the schema to `validators`. The key is the timing (`onChange`, `onBlur`, `onSubmit`), which replaces `mode`.

```tsx
// components/ZodForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const schema = z.object({ email: z.email('Invalid email') })

export function ZodForm() {
  const form = useForm({
    defaultValues: { email: '' },
    validators: {
      onBlur: schema, // RHF: resolver + mode 'onBlur'
    },
  })

  return (
    <form.Field name="email">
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

## Migration Checklist

- [ ] Install `@tanstack/react-form` (and `@tanstack/react-form-nextjs` for Server Actions)
- [ ] Remove `react-hook-form` and `@hookform/resolvers`
- [ ] Replace `useForm()` with the TanStack version and move defaults to `defaultValues`
- [ ] Convert `register()` calls to `<form.Field>` render functions
- [ ] Move validation to the `validators` prop (schema or function)
- [ ] Replace `watch()` with `form.Subscribe` / `useSelector(form.store, ...)`
- [ ] Update error rendering (schema errors are issue objects: read `.message`)
- [ ] Call `form.handleSubmit()` from the native `onSubmit` after `preventDefault()`
- [ ] Test form submission flow

## When to Migrate

**Migrate if:**
- New project starting
- Complex nested forms needed
- Better TypeScript support required
- Minimal re-renders important

**Keep RHF if:**
- Legacy project with extensive RHF usage
- Team expertise with RHF
- Dynamic field counts with performance optimization
