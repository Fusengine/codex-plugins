---
name: "TanStack Form SSR & Hydration"
description: "Server-validated TanStack Form with formOptions, createServerValidate, mergeForm and useTransform (Next.js App Router, @tanstack/react-form-nextjs)"
---

# TanStack Form SSR & Hydration Patterns

A form validated on the server through a Server Action, with the server result merged back into the client form. Official guide: `guides/ssr` on tanstack.com/form (section "Using TanStack Form in a Next.js App Router").

Everything comes from one package, `@tanstack/react-form-nextjs` (it re-exports `@tanstack/react-form`). Import `formOptions` and `createServerValidate` from it on the server side too: the client entry point of `@tanstack/react-form` would pull React hooks into the server bundle.

| Piece | Role |
|-------|------|
| `formOptions` | Share the form shape (`defaultValues`) between client and server |
| `createServerValidate` | Build the server validator: `{ ...formOpts, onServerValidate }` |
| `ServerValidateError` | Thrown by the validator; `e.formState` is what the action returns |
| `initialFormState` | Initial state of `useActionState` |
| `mergeForm` + `useTransform` | Merge the action result into the client form |

For TanStack Start the same pieces come from `@tanstack/react-form-start`, with a server function instead of a Server Action and `getFormData()` (Start only) to read the result in a loader.

## 1. Shared Form Options

```ts
// lib/forms/login-form.ts
import { formOptions } from '@tanstack/react-form-nextjs'

export interface LoginValues {
  email: string
  password: string
  rememberMe: boolean
}

const defaultValues: LoginValues = {
  email: '',
  password: '',
  rememberMe: false,
}

/** Form options shared by the client form and the Server Action. */
export const loginFormOpts = formOptions({ defaultValues })
```

## 2. Server Action with onServerValidate

```ts
// app/login/actions.ts
'use server'

import { cookies } from 'next/headers'
import {
  ServerValidateError,
  createServerValidate,
} from '@tanstack/react-form-nextjs'
import { loginFormOpts } from '@/lib/forms/login-form'
import { findUserByEmail, verifyPassword } from '@/lib/auth'

/**
 * Server-only validation. It is the only validator that runs on the server,
 * so re-check everything the client checks.
 * Return a string (form error), { fields: { name: message } }, or nothing.
 */
const serverValidate = createServerValidate({
  ...loginFormOpts,
  onServerValidate: async ({ value }) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
      return { fields: { email: 'Invalid email format' } }
    }
    if (value.password.length < 8) {
      return { fields: { password: 'Password must be at least 8 characters' } }
    }

    const user = await findUserByEmail(value.email)
    if (!user || !(await verifyPassword(value.password, user.passwordHash))) {
      // Same message for both cases: do not reveal which emails exist
      return 'Invalid email or password'
    }
  },
})

/**
 * Login action, used with useActionState.
 *
 * @param _prev - Previous action state (unused)
 * @param formData - Submitted form data
 * @returns The form state to merge on a validation error, nothing on success
 */
export async function loginAction(_prev: unknown, formData: FormData) {
  try {
    // FormData holds strings: tell the parser which keys are booleans
    const value = await serverValidate(formData, { booleans: ['rememberMe'] })

    const cookieStore = await cookies()
    cookieStore.set('session', crypto.randomUUID(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: value.rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24,
    })
  } catch (e) {
    if (e instanceof ServerValidateError) {
      return e.formState
    }
    // Some other error occurred while validating the form
    throw e
  }
  // Do not return a custom success object: it would not match the form state
  // type that mergeForm expects. Redirect from the page or a client effect.
}
```

## 3. Client Form with mergeForm

```tsx
// app/login/login-form.tsx
'use client'

import { useActionState } from 'react'
import {
  initialFormState,
  mergeForm,
  useForm,
  useSelector,
  useTransform,
} from '@tanstack/react-form-nextjs'
import { loginFormOpts } from '@/lib/forms/login-form'
import { loginAction } from './actions'

/** Login form: client validation first, server validation merged back. */
export function LoginForm() {
  const [state, action] = useActionState(loginAction, initialFormState)

  const form = useForm({
    ...loginFormOpts,
    transform: useTransform(
      (baseForm) => mergeForm(baseForm, state!),
      [state],
    ),
  })

  const formErrors = useSelector(form.store, (formState) => formState.errors)
  // Keep the server strings: with a form-level Standard Schema the entries
  // can be records of issues per field, which must not be printed as text
  const formMessages = formErrors.flatMap((error): string[] =>
    typeof error === 'string' ? [error] : [],
  )

  return (
    <form action={action as never} onSubmit={() => form.handleSubmit()}>
      {formMessages.map((message) => (
        <p key={message} role="alert">
          {message}
        </p>
      ))}

      <form.Field
        name="email"
        validators={{
          onChange: ({ value }) =>
            value.includes('@') ? undefined : 'Email must contain @',
        }}
      >
        {(field) => (
          <div>
            <label htmlFor={field.name}>Email</label>
            <input
              id={field.name}
              name={field.name} // the key in the POST body: required
              type="email"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <p key={String(error)} role="alert">
                {String(error)}
              </p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field name="password">
        {(field) => (
          <div>
            <label htmlFor={field.name}>Password</label>
            <input
              id={field.name}
              name={field.name}
              type="password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <p key={String(error)} role="alert">
                {String(error)}
              </p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field name="rememberMe">
        {(field) => (
          <label>
            <input
              type="checkbox"
              name={field.name}
              checked={field.state.value}
              onChange={(e) => field.handleChange(e.target.checked)}
            />
            Remember me
          </label>
        )}
      </form.Field>

      <form.Subscribe
        selector={(formState) => [formState.canSubmit, formState.isSubmitting] as const}
      >
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        )}
      </form.Subscribe>
    </form>
  )
}
```

Field errors of the fields above are strings (function validators and server messages), so they print as is. If a field also has a Standard Schema validator, its errors are issue objects: render `typeof error === 'string' ? error : error?.message`.

## 4. Page

```tsx
// app/login/page.tsx (Server Component)
import { LoginForm } from './login-form'

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-semibold">Sign in</h1>
      <LoginForm />
    </main>
  )
}
```

## Key Patterns Summary

| Pattern | Purpose | Where |
|---------|---------|-------|
| `formOptions()` | One form shape for both sides | `lib/forms/*.ts` |
| `createServerValidate({ ...opts, onServerValidate })` | Server-only validation | Server Action file |
| `ServerValidateError` + `e.formState` | Return validation errors to the client | Server Action `catch` |
| `useActionState(action, initialFormState)` | Hold the action result | Client component |
| `mergeForm` in `useTransform` | Merge the result into the form | `useForm({ transform })` |
| `name={field.name}` on every input | POST key | Client inputs |

## Common Mistakes

- Importing `createServerValidate` from `@tanstack/form` (no such package) or `@tanstack/react-form` (it lives in `-nextjs` / `-start`).
- Passing `onServer` or `onServerValidate` to `useForm`: only `createServerValidate` takes `onServerValidate`.
- Writing server errors with `form.setFieldMeta`: field errors are recomputed on the next validation and the write is lost. Return them from `onServerValidate`.
- Returning `{ success: true }` from the action: return nothing on success.
