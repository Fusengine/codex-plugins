---
name: server-actions
description: Next.js 16 Server Actions with TanStack Form validation
when-to-use: Implementing form submission with server-side validation
keywords: createServerValidate, ServerValidateError, onServerValidate, useActionState
priority: high
requires: validation-zod.md
related: basic-usage.md
---

# Server Actions with TanStack Form

Two supported flows. Official guide: https://tanstack.com/form/latest/docs/framework/react/guides/ssr

| Flow | Use when | Where |
|------|----------|-------|
| Form `action` + `createServerValidate` | The form must work before hydration; the server owns validation | [client-form.md](client-form.md), [server-validation.md](server-validation.md) |
| `onSubmitAsync` calling the action | A client-driven submit (no progressive enhancement), server answers with field errors | below |

## The three exports of `@tanstack/react-form-nextjs`

| Export | Where | Role |
|--------|-------|------|
| `createServerValidate({ ...formOpts, onServerValidate })` | action file | Returns `serverValidate(formData, info?)`: decodes the `FormData`, runs `onServerValidate`, throws on error |
| `ServerValidateError` | action file | Thrown by `serverValidate`; `e.formState` is what the action returns |
| `initialFormState`, `mergeForm`, `useTransform` | client form | Feed the action state back into the form with `useActionState` |

`onServerValidate` returns a string (form-level error), `{ fields: { name: 'message' } }`, or nothing. It is not a `useForm` option and there is no `ServerValidateError(field, message)` constructor: return the error from `onServerValidate`.

## Client-driven flow

The action is a plain async function; the form calls it from the form-level `onSubmitAsync` validator, which runs only after the sync validators passed. Returning `{ form, fields }` refuses the submit and puts the messages on the form and on the named fields.

```ts
// modules/auth/src/actions/sign-up.ts
'use server'

import { z } from 'zod'

const signUpSchema = z.object({ email: z.email() })

/**
 * Creates an account.
 *
 * @param input - Values from the client form
 * @returns The field errors when the email is already registered
 */
export async function signUp(input: { email: string }): Promise<{ errors?: { email: string } }> {
  const parsed = signUpSchema.safeParse(input) // never trust the client
  if (!parsed.success) return { errors: { email: 'Invalid email' } }
  if (parsed.data.email === 'taken@example.com') return { errors: { email: 'Email already registered' } }
  return {}
}
```

```tsx
// modules/auth/components/SignUpForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { signUp } from '../src/actions/sign-up'

export function SignUpForm({ onDone }: { onDone: () => void }) {
  const form = useForm({
    defaultValues: { email: '' },
    validators: {
      onChange: z.object({ email: z.email('Invalid email') }),
      onSubmitAsync: async ({ value }) => {
        const { errors } = await signUp(value)
        return errors ? { form: 'Sign-up refused', fields: errors } : null
      },
    },
    onSubmit: () => onDone(), // only when the action accepted the values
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
              <p key={String(typeof error === 'string' ? error : error?.message)}>
                {typeof error === 'string' ? error : error?.message}
              </p>
            ))}
          </div>
        )}
      </form.Field>
      <button type="submit">Sign up</button>
    </form>
  )
}
```

## SOLID Action Paths

Store server actions in `modules/[feature]/src/actions/`:

```text
modules/
├── auth/
│   ├── components/
│   └── src/
│       ├── actions/
│       │   ├── sign-up.ts
│       │   ├── sign-in.ts
│       │   └── reset-password.ts
│       └── interfaces/
```

**Best Practice**: Keep actions small, focused on one operation per file.
