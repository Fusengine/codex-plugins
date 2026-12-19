---
name: field-api
description: Complete Field API reference with state, handlers, and validators
when-to-use: Understanding field state, validation, and event handling
keywords: field.state, handleChange, handleBlur, meta.errors, meta.isTouched
priority: high
requires: basic-usage.md
related: validation-zod.md, async-validation.md
---

# Field API Reference

A field is created by `<form.Field name="...">` and handed to its render function. There is no `form.getFieldState()`, `form.getFieldProps()` or `field.getInputProps()`: read and write through the `field` argument. Official guide: https://tanstack.com/form/latest/docs/framework/react/guides/basic-concepts

## Field State Structure

```ts
// fragment: shape of the `field` render argument (not runnable)
field.name                    // 'email'
field.state.value             // Current field value
field.state.meta.errors       // Array of validation errors (shape: see "Error shapes")
field.state.meta.errorMap     // Errors keyed by cause: onChange, onBlur, onSubmit, onServer...
field.state.meta.isTouched    // Field has been touched
field.state.meta.isBlurred    // Field has been blurred
field.state.meta.isDirty      // Value modified by the user (opposite of isPristine)
field.state.meta.isPristine   // Value not modified by the user
field.state.meta.isDefaultValue // Current value equals the default value
field.state.meta.isValid      // No error
field.state.meta.isValidating // Async validation in progress
```

## Event Handlers

| Handler | Effect |
|---------|--------|
| `field.handleChange(value)` | Writes the value, runs `onChange` validators |
| `field.handleBlur()` | Marks the field blurred, runs `onBlur` validators |

## Validators Configuration

Validators are a prop of `form.Field` (or of `useForm` for form-level). They receive `{ value, fieldApi }` and return an error or `undefined`.

```tsx
// components/ProfileForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'

export function ProfileForm() {
  const form = useForm({
    defaultValues: { name: '', role: '', terms: false },
    onSubmit: async ({ value }) => console.log(value),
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
        name="name"
        validators={{
          onChange: ({ value }) => (value.length < 2 ? 'At least 2 characters' : undefined),
          onBlur: ({ value }) => (value.trim() === '' ? 'Required' : undefined),
        }}
      >
        {(field) => (
          <div>
            <label htmlFor={field.name}>Name</label>
            <input
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {!field.state.meta.isValid && <em role="alert">{field.state.meta.errors.join(', ')}</em>}
          </div>
        )}
      </form.Field>

      <form.Field name="role">
        {(field) => (
          <select
            name={field.name}
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
          >
            <option value="">Select role</option>
            <option value="admin">Admin</option>
          </select>
        )}
      </form.Field>

      <form.Field name="terms">
        {(field) => (
          <input
            type="checkbox"
            name={field.name}
            checked={field.state.value}
            onChange={(e) => field.handleChange(e.target.checked)}
          />
        )}
      </form.Field>

      <button type="submit">Save</button>
    </form>
  )
}
```

- **onChange**: real-time as the user types
- **onBlur**: after the field loses focus
- **onSubmit**: when the form is submitted
- **onMount**: when the field mounts
- `onChange`, `onBlur` and `onSubmit` have an async twin (`onChangeAsync`, `onBlurAsync`, `onSubmitAsync`), see [async-validation.md](async-validation.md)

## Error shapes

`field.state.meta.errors` has the type of what the validators return:

| Validator | `errors[i]` | Render |
|-----------|-------------|--------|
| Function returning a string | `string` | `errors.join(', ')` |
| Standard Schema (Zod, Valibot...), field-level or form-level | issue object | `errors.map((e) => e?.message)` |
| Server (`onServer`, from `mergeForm`) | the string the server returned | `errors.join(', ')` |

Never render an issue object directly: React refuses to render it. When one field mixes both kinds, normalise once with `typeof error === 'string' ? error : error?.message`.

## Error Display Patterns

```tsx
// components/EmailField.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

export function EmailField() {
  const form = useForm({ defaultValues: { email: '' } })

  return (
    <form.Field name="email" validators={{ onChange: z.email('Invalid email') }}>
      {(field) => (
        <div>
          <input
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
          />
          {field.state.meta.isTouched && !field.state.meta.isValid && (
            <ul className="errors">
              {field.state.meta.errors.map((error) => (
                <li key={error?.message}>{error?.message}</li>
              ))}
            </ul>
          )}
          {field.state.meta.isValidating && <span>Checking...</span>}
        </div>
      )}
    </form.Field>
  )
}
```

`isTouched && !isValid` is the condition used by the shadcn `Field` pattern, see [shadcn-integration.md](shadcn-integration.md).
