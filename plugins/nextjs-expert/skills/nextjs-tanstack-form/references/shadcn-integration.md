---
name: shadcn-integration
description: Integrating TanStack Form with shadcn/ui Field components
when-to-use: Building forms with shadcn/ui Input, Label, Button components
keywords: shadcn, Field, FieldLabel, FieldError, Input, Button
priority: high
requires: basic-usage.md
related: field-api.md
---

# shadcn/ui Integration

shadcn/ui ships a `Field` family built for TanStack Form (https://ui.shadcn.com/docs/forms/tanstack-form): `Field` carries `data-invalid`, `FieldLabel` the label, `FieldError` the messages. The snippets compile against the registry components of both the Base UI and the Radix UI bases; install the components with the shadcn CLI (see the `nextjs-shadcn` skill).

## Basic Field Pattern

`FieldError errors` takes `Array<{ message?: string } | undefined>`: it accepts the issues of a Standard Schema validator directly. Use Zod for the validators of shadcn fields (a function validator returning a string would need `{ message }` wrapping).

```tsx
// components/UserForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { Button } from '@/modules/cores/shadcn/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/modules/cores/shadcn/components/ui/field'
import { Input } from '@/modules/cores/shadcn/components/ui/input'

const userSchema = z.object({
  email: z.email('Invalid email'),
  username: z.string().min(3, 'At least 3 characters'),
})

export function UserForm({ onSave }: { onSave: (value: z.infer<typeof userSchema>) => Promise<void> }) {
  const form = useForm({
    defaultValues: { email: '', username: '' },
    validators: { onChange: userSchema },
    onSubmit: async ({ value }) => onSave(value),
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field name="email">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>

        <form.Field name="username">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Username</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>
      </FieldGroup>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}
```

The `Field` + `isInvalid` + `FieldError` block is the same for every control: extract a component taking the `field` (`AnyFieldApi`, see [typescript.md](typescript.md)) once a form has three or more fields.

## Select & Checkbox

Value handlers differ between the bases (Radix passes `boolean | 'indeterminate'`, Base UI passes `boolean` and a second argument), so normalise in the handler. `NativeSelect` is a styled `<select>` and works the same on every base; for the custom `Select`, check its `onValueChange` signature for your base first (`shadcn docs select -b base|radix`).

```tsx
// components/RoleForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { Checkbox } from '@/modules/cores/shadcn/components/ui/checkbox'
import { Field, FieldLabel } from '@/modules/cores/shadcn/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/modules/cores/shadcn/components/ui/native-select'

export function RoleForm() {
  const form = useForm({ defaultValues: { role: '', terms: false } })

  return (
    <>
      <form.Field name="role">
        {(field) => (
          <Field>
            <FieldLabel htmlFor={field.name}>Role</FieldLabel>
            <NativeSelect
              id={field.name}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
            >
              <NativeSelectOption value="">Choose role...</NativeSelectOption>
              <NativeSelectOption value="admin">Admin</NativeSelectOption>
            </NativeSelect>
          </Field>
        )}
      </form.Field>

      <form.Field name="terms">
        {(field) => (
          <Field orientation="horizontal">
            <Checkbox
              id={field.name}
              checked={field.state.value}
              onCheckedChange={(checked) => field.handleChange(checked === true)}
            />
            <FieldLabel htmlFor={field.name}>Accept the terms</FieldLabel>
          </Field>
        )}
      </form.Field>
    </>
  )
}
```

## Loading State with form.Subscribe

Select one primitive (`state.isSubmitting`): the button re-renders only when it changes (see [performance.md](performance.md)).

## Key Points

- Wrap each control in `form.Field` for state binding
- Use `field.state.value` and `field.handleChange()` for input sync
- Errors: `isTouched && !isValid` gates the display, `FieldError errors={field.state.meta.errors}` renders it
- Mark the control `aria-invalid` and the `Field` `data-invalid`
- Import from `@/modules/cores/shadcn/components/ui/` for SOLID compliance
