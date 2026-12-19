---
name: typescript
description: TypeScript patterns with DeepKeys, DeepValue, and type inference
when-to-use: Understanding form type safety and generic patterns
keywords: DeepKeys, DeepValue, AnyFieldApi, withForm, createFormHook, z.infer, generics
priority: medium
requires: validation-zod.md
related: field-api.md
---

# TypeScript Patterns in TanStack Form

Types come from `defaultValues`: do not pass generics to `useForm`. The 12 type parameters of `useForm` and `FormApi` (23 for `FieldApi`) are inferred from the options; writing them by hand is never needed.

## Schema Type Inference

```ts
// lib/user-schema.ts
import { z } from 'zod'

export const userSchema = z.object({
  name: z.string(),
  email: z.email(),
  address: z.object({
    street: z.string(),
    city: z.string(),
  }),
})

export type UserFormData = z.infer<typeof userSchema>
// { name: string; email: string; address: { street: string; city: string } }
```

## Typing the form from defaultValues

```tsx
// components/UserForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import type { UserFormData } from '@/lib/user-schema'

const defaultValues: UserFormData = {
  name: '',
  email: '',
  address: { street: '', city: '' },
}

export function UserForm({ onSave }: { onSave: (user: UserFormData) => Promise<void> }) {
  const form = useForm({
    defaultValues, // the form value type is UserFormData
    validators: {
      onChange: ({ value }) => (value.email.includes('@') ? undefined : 'Invalid email'), // value is typed
    },
    onSubmit: async ({ value }) => {
      await onSave(value) // value is UserFormData
      console.log(value.address.street)
    },
  })

  return (
    <form.Field name="address.street">
      {(field) => (
        // `name` is checked against the paths of UserFormData, `field.state.value` is a string
        <input
          value={field.state.value}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      )}
    </form.Field>
  )
}
```

A misspelled name (`address.stret`) is a compile error. Array items use brackets: `guests[0].name`.

## DeepKeys and DeepValue

`@tanstack/react-form` exports the helper types used for paths:

```ts
// lib/form-paths.ts
import type { DeepKeys, DeepValue } from '@tanstack/react-form'
import type { UserFormData } from './user-schema'

export type UserKeys = DeepKeys<UserFormData>
// 'name' | 'email' | 'address' | 'address.street' | 'address.city'

export type StreetType = DeepValue<UserFormData, 'address.street'>
// string
```

## Reusable field components

A component that renders any field takes `AnyFieldApi`:

```tsx
// components/FieldInfo.tsx
import type { AnyFieldApi } from '@tanstack/react-form'

/**
 * Shows the validation state of any field.
 *
 * @param field - The field render argument of `form.Field`
 */
export function FieldInfo({ field }: { field: AnyFieldApi }) {
  return (
    <>
      {field.state.meta.isTouched && !field.state.meta.isValid ? (
        <em>{field.state.meta.errors.map((error) => (typeof error === 'string' ? error : error?.message)).join(', ')}</em>
      ) : null}
      {field.state.meta.isValidating ? 'Validating...' : null}
    </>
  )
}
```

Use it as `{(field) => <><input ... /><FieldInfo field={field} /></>}`. `AnyFieldApi` and `AnyFormApi` are the loosest types: values are `any`, so keep them for display components only.

## Passing a typed form to a child component

`withForm` keeps full type safety without generics (https://tanstack.com/form/latest/docs/framework/react/guides/form-composition). Create the hooks once:

```tsx
// lib/forms/app-form.tsx
import { createFormHook, createFormHookContexts } from '@tanstack/react-form'

export const { fieldContext, formContext, useFieldContext } = createFormHookContexts()

/**
 * Text input bound to the string field it is rendered in.
 *
 * @param label - Visible label
 */
export function TextField({ label }: { label: string }) {
  const field = useFieldContext<string>()
  return (
    <label>
      {label}
      <input
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
      />
    </label>
  )
}

export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField },
  formComponents: {},
})
```

The child and the parent share one `formOptions`: `withForm` requires the form it receives to have exactly these values.

```ts
// lib/forms/checkout-form.ts
import { formOptions } from '@tanstack/react-form'

export const checkoutOpts = formOptions({
  defaultValues: { name: '', address: { street: '', city: '' } },
})
```

```tsx
// components/AddressSection.tsx
'use client'

import { withForm } from '@/lib/forms/app-form'
import { checkoutOpts } from '@/lib/forms/checkout-form'

/** Address part of a larger form: `form` is typed from the shared options. */
export const AddressSection = withForm({
  ...checkoutOpts, // `defaultValues` here are for type-checking only, not used at runtime
  props: { title: 'Address' },
  render: function Render({ form, title }) {
    return (
      <fieldset>
        <legend>{title}</legend>
        <form.AppField name="address.street">{(field) => <field.TextField label="Street" />}</form.AppField>
        <form.AppField name="address.city">{(field) => <field.TextField label="City" />}</form.AppField>
      </fieldset>
    )
  },
})
```

```tsx
// components/CheckoutForm.tsx
'use client'

import { useAppForm } from '@/lib/forms/app-form'
import { checkoutOpts } from '@/lib/forms/checkout-form'
import { AddressSection } from './AddressSection'

export function CheckoutForm() {
  const form = useAppForm({ ...checkoutOpts })

  return <AddressSection form={form} title="Delivery address" />
}
```

Name the render function (`render: function Render`) so ESLint treats it as a component.
