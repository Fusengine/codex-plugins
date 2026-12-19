---
name: form-state
description: Form-level state management with canSubmit, isSubmitting, isDirty
when-to-use: Managing form submission state, validation status, dirty tracking
keywords: canSubmit, isSubmitting, isValid, isDirty, isTouched, errorMap
priority: medium
requires: basic-usage.md
related: field-api.md
---

# Form State Management

## Form State Properties

`form.state` is a snapshot. It does not re-render the component: read it in event handlers, and use `form.Subscribe` or `useSelector` to render from it.

```ts
// fragment: properties of form.state (not runnable)
form.state.values          // Current values
form.state.canSubmit       // false once a validator failed after the form was touched
form.state.isSubmitting    // handleSubmit is running
form.state.isSubmitted     // true after a submit whose onSubmit succeeded; false again at the next attempt
form.state.isValid         // No form or field error
form.state.isDirty         // Any field modified by the user
form.state.isPristine      // No field modified
form.state.isTouched       // Any field touched
form.state.errors          // Array of form-level errors: strings from a function validator, Record<field, issue[]> from a form-level Standard Schema
form.state.errorMap        // Form-level errors by cause: onChange, onBlur, onSubmit, onServer
form.state.fieldMeta       // Meta of every field, keyed by name
```

## Subscribe for Selective Re-renders

`form.Subscribe` is a component. Its `selector` picks the state to watch and `children` receives the selection. Return a tuple `as const` when the entries have different types.

```tsx
// components/SubmitBar.tsx
'use client'

import { useForm } from '@tanstack/react-form'

export function SubmitBar() {
  const form = useForm({ defaultValues: { email: '' } })

  return (
    <>
      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit || isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        )}
      </form.Subscribe>

      {/* Without a selector, children receives the whole state: re-renders on every change */}
      <form.Subscribe>
        {(state) => (
          <p>
            Valid: {String(state.isValid)} / Dirty: {String(state.isDirty)}
          </p>
        )}
      </form.Subscribe>
    </>
  )
}
```

## useSelector for State Access

Inside the component that owns the form, read the store with `useSelector(form.store, selector)` (`useStore` is its deprecated alias). `form.useStore` does not exist.

```tsx
// components/DirtyBadge.tsx
'use client'

import { useForm, useSelector } from '@tanstack/react-form'

export function DirtyBadge() {
  const form = useForm({ defaultValues: { email: '' } })

  const isDirty = useSelector(form.store, (state) => state.isDirty)
  const email = useSelector(form.store, (state) => state.values.email)

  return <span>{isDirty ? `Unsaved: ${email}` : 'Saved'}</span>
}
```

## Errors

```tsx
// components/FormErrors.tsx
'use client'

import { useForm, useSelector } from '@tanstack/react-form'

export function FormErrors() {
  const form = useForm({
    defaultValues: { email: '' },
    validators: {
      onChange: ({ value }) => (value.email.includes('@') ? undefined : 'Email must contain @'),
    },
  })

  // Form-level errors: an array
  const formErrors = useSelector(form.store, (state) => state.errors)
  // Errors of one field: from its meta
  const emailMeta = useSelector(form.store, (state) => state.fieldMeta.email)

  return (
    <div>
      {formErrors.map((error) => (
        <p key={String(error)}>{String(error)}</p>
      ))}
      <p>{emailMeta?.errors.length ?? 0} field error(s)</p>
    </div>
  )
}
```

## Reset, Submit and Validation Methods

```tsx
// components/ProfileActions.tsx
'use client'

import { useForm } from '@tanstack/react-form'

export function ProfileActions({ save }: { save: (email: string) => Promise<void> }) {
  const form = useForm({
    defaultValues: { email: '' },
    onSubmit: async ({ value }) => save(value.email), // valid values only
    onSubmitInvalid: ({ value }) => console.warn('Refused', value), // the user tried an invalid form
  })

  return (
    <>
      <button type="button" onClick={() => form.reset()}>
        Reset
      </button>
      <button type="button" onClick={() => form.setFieldValue('email', 'ada@example.com', { dontValidate: true })}>
        Prefill
      </button>
      <button
        type="button"
        onClick={async () => {
          await form.validateAllFields('change') // field-level validators only
          if (form.state.isFieldsValid) await form.handleSubmit()
        }}
      >
        Validate then submit
      </button>
    </>
  )
}
```

`setFieldValue` options: `dontUpdateMeta`, `dontValidate`, `dontRunListeners`. `form.reset()` restores the default values. `form.reset(values)` loads those values and also makes them the new defaults; pass `{ keepDefaultValues: true }` as second argument to keep the original defaults. `form.resetField('email')` resets one field.

## Complete Example

```tsx
// components/LoginForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const loginSchema = z.object({ email: z.email('Invalid email'), password: z.string().min(8, 'Min 8 characters') })

export function LoginForm({ onLogin }: { onLogin: (value: z.infer<typeof loginSchema>) => Promise<void> }) {
  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: { onChange: loginSchema },
    onSubmit: async ({ value }) => onLogin(value),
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
          <input
            aria-label="Email"
            name={field.name}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>
      <form.Field name="password">
        {(field) => (
          <input
            aria-label="Password"
            type="password"
            name={field.name}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit || isSubmitting}>
            {isSubmitting ? 'Loading...' : 'Login'}
          </button>
        )}
      </form.Subscribe>
    </form>
  )
}
```
