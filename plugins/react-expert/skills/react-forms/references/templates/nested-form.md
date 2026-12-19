---
title: Nested Object Fields
description: Handle nested form fields (user profile with address) using TanStack Form and Zod
category: forms
complexity: intermediate
tags: [nested-forms, tanstack-form, zod, validation]
version: 2.0.0
lastUpdated: 2026-12-12
author: React Expert
---

# Nested Form Template

Template for managing nested object fields, such as a user profile with an embedded address. TanStack Form addresses nested values with dot notation field names and validates the whole object with one Standard Schema.

## Key Concepts

- **Nested defaultValues**: the structure mirrors the form data hierarchy
- **Dot notation**: `address.street` reads and writes `values.address.street`
- **Nested validation**: Zod `z.object()` inside `z.object()`, passed directly to `validators`
- **Section grouping**: organize complex forms with `fieldset` / `legend`
- **Type safety**: field names and values are inferred from `defaultValues`

Source: https://tanstack.com/form/latest/docs/framework/react/guides/basic-concepts

## Installation

```bash
bun add @tanstack/react-form zod
```

## Complete Example

```tsx
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  email: z.email('Invalid email address'),
  address: z.object({
    street: z.string().min(1, 'Street is required'),
    city: z.string().min(1, 'City is required'),
    zipCode: z.string().regex(/^\d{4,5}$/, 'Invalid ZIP code'),
  }),
})

type ProfileValues = z.infer<typeof profileSchema>

const defaultValues: ProfileValues = {
  firstName: '',
  email: '',
  address: { street: '', city: '', zipCode: '' },
}

/**
 * Profile form with a nested address section.
 *
 * @param onSave - Called with the validated values on submit
 */
export function ProfileForm({ onSave }: { onSave: (values: ProfileValues) => Promise<void> }) {
  const form = useForm({
    defaultValues,
    validators: { onChange: profileSchema },
    onSubmit: async ({ value }) => onSave(value),
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <fieldset>
        <legend>Profile</legend>

        <form.Field name="firstName">
          {(field) => (
            <label>
              First name
              <input
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <span role="alert">{field.state.meta.errors.map((e) => e?.message).join(', ')}</span>
              )}
            </label>
          )}
        </form.Field>
      </fieldset>

      <fieldset>
        <legend>Address</legend>

        <form.Field name="address.street">
          {(field) => (
            <label>
              Street
              <input
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <span role="alert">{field.state.meta.errors.map((e) => e?.message).join(', ')}</span>
              )}
            </label>
          )}
        </form.Field>
      </fieldset>

      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit}>
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
        )}
      </form.Subscribe>
    </form>
  )
}
```

Repeat the `form.Field` block for `email`, `address.city` and `address.zipCode`. In a real project, wrap the label, input and error in a shared field component (see `form-composition.md`) built on shadcn/ui `Field` (see the `react-shadcn` skill) instead of repeating the markup.

## Dependencies

```json
{
  "dependencies": {
    "react": "^19.3.0",
    "@tanstack/react-form": "^1.33.0",
    "zod": "^4.0.0"
  }
}
```

## Common Pitfalls

1. **Schema/defaults mismatch**: nested `defaultValues` must match the nested schema, or fields start `undefined`.
2. **Typed paths**: a typo in `address.stret` is a compile error, so keep `defaultValues` typed.
3. **Error access**: errors live on `field.state.meta.errors`; Standard Schema issues expose `.message`.

## Best Practices

1. **Mirror structure**: nested defaultValues match the nested schema
2. **Type safety**: infer types with `z.infer<typeof schema>`
3. **Show errors after touch**: gate on `field.state.meta.isTouched`
4. **Fieldset grouping**: organize complex forms into logical sections
5. **Validate early**: use `validators.onChange` (or `onBlur` for expensive rules)

## See Also

- [Basic Form Template](./basic-form.md)
- [Dynamic Arrays](./dynamic-fields.md)
- [Zod Validation](../zod-validation.md)
