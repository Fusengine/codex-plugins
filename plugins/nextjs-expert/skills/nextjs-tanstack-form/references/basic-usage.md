---
name: basic-usage
description: Basic TanStack Form patterns with useForm, Field, and formOptions
when-to-use: Creating simple forms with validation
keywords: useForm, Field, formOptions, defaultValues, onSubmit
priority: high
requires: installation.md
related: field-api.md, validation-zod.md
---

# Basic TanStack Form Usage

Essential TanStack Form patterns for Next.js forms (`@tanstack/react-form` 1.33). Official guide: https://tanstack.com/form/latest/docs/framework/react/quick-start

## Form Options Pattern (Shared)

The schema lives in its own file: the Server Action imports it, and a file that imports `@tanstack/react-form` must not reach server code.

```ts
// lib/forms/contact-schema.ts
import { z } from 'zod'

export const contactSchema = z.object({
  name: z.string().min(1, 'Name required'),
  email: z.email('Invalid email'),
  message: z.string().min(10, 'Min 10 characters'),
})

export type ContactFormData = z.infer<typeof contactSchema>
```

```ts
// lib/forms/contact-form.ts
import { formOptions } from '@tanstack/react-form'
import type { ContactFormData } from './contact-schema'

export const contactFormOpts = formOptions({
  defaultValues: {
    name: '',
    email: '',
    message: '',
  } satisfies ContactFormData,
})
```

A form that also feeds a Server Action imports `formOptions` from `@tanstack/react-form-nextjs` instead (see [server-validation.md](server-validation.md)).

---

## The Server Action

```ts
// app/actions/contact.ts
'use server'

import { contactSchema, type ContactFormData } from '@/lib/forms/contact-schema'

/**
 * Stores a contact message.
 *
 * @param value - Values coming from the client form
 * @returns An error message when the message was refused
 */
export async function submitContact(value: ContactFormData): Promise<{ error?: string }> {
  const parsed = contactSchema.safeParse(value) // never trust the client
  if (!parsed.success) return { error: 'Invalid message' }
  return {}
}
```

---

## Form Component

```tsx
// components/ContactForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { contactFormOpts } from '@/lib/forms/contact-form'
import { contactSchema } from '@/lib/forms/contact-schema'
import { submitContact } from '@/app/actions/contact'

export function ContactForm() {
  const form = useForm({
    ...contactFormOpts,
    validators: {
      onChange: contactSchema, // Standard Schema: pass the schema, errors reach the fields
      onSubmitAsync: async ({ value }) => {
        const result = await submitContact(value)
        // `{ form, fields }` is the shape of a server-side refusal
        return result.error ? { form: result.error, fields: {} } : null
      },
    },
    onSubmit: ({ formApi }) => formApi.reset(), // runs only when every validator passed
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
      className="mx-auto max-w-md space-y-4 p-6"
    >
      <form.Field name="name">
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
            {field.state.meta.errors.map((error) => (
              <p key={error?.message} className="text-sm text-red-500">{error?.message}</p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field name="email">
        {(field) => (
          <div>
            <label htmlFor={field.name}>Email</label>
            <input
              id={field.name}
              name={field.name}
              type="email"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <p key={error?.message} className="text-sm text-red-500">{error?.message}</p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field name="message">
        {(field) => (
          <div>
            <label htmlFor={field.name}>Message</label>
            <textarea
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <p key={error?.message} className="text-sm text-red-500">{error?.message}</p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting, state.errorMap.onSubmit] as const}>
        {([canSubmit, isSubmitting, submitError]) => (
          <div>
            {submitError ? <p role="alert">{String(submitError)}</p> : null}
            <button type="submit" disabled={!canSubmit || isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send'}
            </button>
          </div>
        )}
      </form.Subscribe>
    </form>
  )
}
```

The same three-line binding (`value`, `onBlur`, `onChange`) and the same error loop apply to every field. Extract a field component once there are three or more (see [shadcn-integration.md](shadcn-integration.md)).

---

## Key Concepts

| Concept | Purpose |
|---------|---------|
| `formOptions()` | Shared config (defaults, validation) |
| `useForm()` | Initialize form with options |
| `form.Field` | Render individual field with state |
| `field.state` | `value` and `meta` (errors, isTouched, isValid, isValidating) |
| `field.handleChange` / `field.handleBlur` | Write the value / mark the field blurred |
| `form.Subscribe` | Watch specific form state with a `selector` |
| `form.handleSubmit()` | Run validation, then `onSubmit` |
| `validators.onSubmitAsync` | Server round-trip on submit; return `{ form, fields }` to refuse |

Errors follow the validator that produced them: a Standard Schema gives issue objects (read `.message`), a function validator gives whatever it returns (usually a string). See [field-api.md](field-api.md).
