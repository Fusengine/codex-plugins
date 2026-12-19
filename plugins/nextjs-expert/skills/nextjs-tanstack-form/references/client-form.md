---
name: client-form
description: Client form patterns with TanStack Form and React 19 useActionState
when-to-use: client-side form handling, form state management, field validation, form submission
keywords: TanStack Form, client forms, useActionState, form validation, form submission, React 19
priority: high
requires: server-validation.md
related: server-validation.md
---

# Client Form Patterns

Client form patterns with TanStack Form and React 19. Official guide: https://tanstack.com/form/latest/docs/framework/react/guides/ssr (section "Using TanStack Form in a Next.js App Router").

## Shared Form Options

The options file is imported by the Server Action, so it imports `formOptions` from `@tanstack/react-form-nextjs` (the client package pulls React hooks into the server bundle).

```ts
// lib/forms/user-form.ts
import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

export const userSchema = z.object({
  email: z.email('Invalid email'),
  username: z.string().min(3, 'Min 3 characters'),
  age: z.number().min(18, 'Must be 18+'),
})

export type UserFormData = z.infer<typeof userSchema>

export const userFormOpts = formOptions({
  defaultValues: {
    email: '',
    username: '',
    age: 18,
  } satisfies UserFormData,
})
```

## Client Form Component

```tsx
// app/signup/SignupForm.tsx
'use client'

import { useActionState } from 'react'
import {
  initialFormState,
  mergeForm,
  useForm,
  useSelector,
  useTransform,
} from '@tanstack/react-form-nextjs'
import { createUser } from '@/app/actions/user'
import { userFormOpts, userSchema } from '@/lib/forms/user-form'

export function SignupForm() {
  const [state, action] = useActionState(createUser, initialFormState)

  const form = useForm({
    ...userFormOpts,
    validators: { onChange: userSchema }, // instant client feedback, same schema as the server
    transform: useTransform((baseForm) => mergeForm(baseForm, state!), [state]),
  })

  const formErrors = useSelector(form.store, (s) => s.errors)
  // A form-level Standard Schema puts `Record<field, issue[]>` here (shown by the fields); keep the server's strings
  const serverMessages = formErrors.flatMap((error): string[] => (typeof error === 'string' ? [error] : []))

  return (
    <form action={action as never} onSubmit={() => form.handleSubmit()}>
      {serverMessages.map((message) => (
        <p key={message} role="alert" className="text-red-500">{message}</p>
      ))}

      <form.Field name="email">
        {(field) => (
          <div>
            <label htmlFor={field.name}>Email</label>
            <input
              id={field.name}
              name={field.name} // must be set: it is the key in the POST body
              type="email"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <span key={String(typeof error === 'string' ? error : error?.message)} className="text-red-500">
                {typeof error === 'string' ? error : error?.message}
              </span>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field name="username">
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
          </div>
        )}
      </form.Field>

      <form.Field name="age">
        {(field) => (
          <div>
            <label htmlFor={field.name}>Age</label>
            <input
              id={field.name}
              name={field.name}
              type="number"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.valueAsNumber)}
            />
          </div>
        )}
      </form.Field>

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit}>
            {isSubmitting ? 'Submitting...' : 'Sign Up'}
          </button>
        )}
      </form.Subscribe>
    </form>
  )
}
```

## How it works

- `useActionState(createUser, initialFormState)` gives the action state: the form state returned by the server on refusal, `undefined` after success.
- `useTransform` + `mergeForm` copy that state (errors, values) into the form on every new state.
- `onSubmit={() => form.handleSubmit()}` runs the client validators; React then calls `action` with the `FormData` unless the submit was prevented. The server is the authority: it validates again.
- Server errors reach the fields as strings (`onServer`): the field loop above handles both strings and Standard Schema issues.

## Key Client Imports

```ts
import {
  initialFormState,
  mergeForm,
  useForm,
  useSelector,
  useTransform,
} from '@tanstack/react-form-nextjs'
```

`useSelector(form.store, selector)` reads the store reactively. `useStore` is its deprecated alias.
