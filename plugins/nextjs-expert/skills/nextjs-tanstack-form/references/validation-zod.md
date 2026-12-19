---
name: validation-zod
description: Zod schema validation with TanStack Form v1 via native Standard Schema support
when-to-use: Adding schema-based validation with type inference
keywords: Standard Schema, z.object, safeParse, schema, validation
priority: high
requires: installation.md
related: async-validation.md, server-actions.md
---

# Zod Schema Validation

Official guide: https://tanstack.com/form/latest/docs/framework/react/guides/validation (section "Validation through Schema Libraries").

## Installation

```bash
npm install zod  # no adapter: TanStack Form v1 supports Standard Schema (Zod, Valibot, ArkType) natively
```

## Form-Level Schema

The schema describes the whole `defaultValues` object. It must cover every field: a partial schema is rejected by the types.

```ts
// lib/schemas.ts
import { z } from 'zod'

export const userSchema = z
  .object({
    email: z.email('Invalid email'),
    password: z.string().min(8, 'Password at least 8 chars'),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'], // the error lands on the `confirm` field
  })

export type UserFormData = z.infer<typeof userSchema>
```

## Schema Integration (Standard Schema)

```tsx
// components/UserForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { userSchema, type UserFormData } from '@/lib/schemas'

export function UserForm({ onSave }: { onSave: (value: UserFormData) => void }) {
  const form = useForm({
    defaultValues: { email: '', password: '', confirm: '' } satisfies UserFormData,
    validators: {
      onChange: userSchema, // pass the schema directly
    },
    onSubmit: ({ value }) => onSave(value),
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <form.Field name="email">
        {(field) => (
          <div>
            <input
              aria-label="Email"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <span key={error?.message}>{error?.message /* Standard Schema issue */}</span>
            ))}
          </div>
        )}
      </form.Field>
      <form.Field name="password">
        {(field) => (
          <input
            type="password"
            aria-label="Password"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>
      <form.Field name="confirm">
        {(field) => (
          <div>
            <input
              type="password"
              aria-label="Confirm"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <span key={error?.message}>{error?.message}</span>
            ))}
          </div>
        )}
      </form.Field>
      <button type="submit">Submit</button>
    </form>
  )
}
```

## Field-Level Schema

A field validator receives the field value, so give it the schema of that value, not of the object. Take it from the object schema with `.shape`:

```tsx
// components/EmailOnly.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const profileSchema = z.object({
  email: z.email('Invalid email'),
  nickname: z.string().min(2, 'Too short'),
})

export function EmailOnly() {
  const form = useForm({ defaultValues: { email: '', nickname: '' } })

  return (
    <form.Field name="email" validators={{ onChange: profileSchema.shape.email }}>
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

## Type Inference

`useForm` infers the value type from `defaultValues`, and `<form.Field name>` autocompletes the paths. Derive the defaults' type from the schema so both stay in sync:

```ts
// lib/profile-types.ts
import { z } from 'zod'

export const profileSchema = z.object({ name: z.string(), age: z.string().transform((age) => Number(age)) })

export type ProfileInput = z.input<typeof profileSchema> // what the form holds: age is a string
export type ProfileOutput = z.output<typeof profileSchema> // what `profileSchema.parse` returns: age is a number
```

TanStack Form validates with the schema but does not keep its output: `onSubmit` always receives the input values. Run `schema.parse(value)` inside `onSubmit` to get transformed or coerced values (https://tanstack.com/form/latest/docs/framework/react/guides/submission-handling).

## Custom Error Messages

```ts
// lib/email-schema.ts
import { z } from 'zod'

export const emailSchema = z.object({
  email: z
    .email('Please enter valid email')
    .refine((email) => !email.includes('+'), { message: 'Email cannot contain +' }),
})
```
