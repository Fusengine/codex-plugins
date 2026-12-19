---
title: "Dynamic Field Arrays"
description: "Template for managing dynamic arrays of form fields (add, remove, reorder) with TanStack Form and Zod"
version: "2.0.0"
lastUpdated: "2026-12-12"
author: "React Expert"
category: "Form Management"
tags: ["forms", "arrays", "dynamic-fields", "tanstack-form", "zod"]
difficulty: "intermediate"
related:
  - ../arrays-nested.md
  - ../zod-validation.md
  - ../reactivity.md
---

## Overview

Dynamic field arrays let users add, remove and reorder repeated inputs (phone numbers, social links, line items). TanStack Form manages them with `mode="array"` on the parent field and the array helpers `pushValue`, `removeValue`, `swapValues` and `moveValue`.

Source: https://tanstack.com/form/latest/docs/framework/react/guides/arrays

## Installation

```bash
bun add @tanstack/react-form zod
```

## Component

```tsx
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const contactsSchema = z.object({
  contacts: z
    .array(z.object({ label: z.string().min(1, 'Label is required'), url: z.url('Invalid URL') }))
    .min(1, 'Add at least one contact')
    .max(5, 'At most 5 contacts'),
})

type ContactsValues = z.infer<typeof contactsSchema>

const defaultValues: ContactsValues = { contacts: [{ label: '', url: '' }] }

/**
 * Editable list of contacts: each row can be added, removed or moved.
 *
 * @param onSave - Called with the validated values on submit
 */
export function ContactsForm({ onSave }: { onSave: (values: ContactsValues) => Promise<void> }) {
  const form = useForm({
    defaultValues,
    validators: { onChange: contactsSchema }, // Standard Schema: pass the schema directly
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
      <form.Field name="contacts" mode="array">
        {(arrayField) => (
          <fieldset>
            <legend>Contacts</legend>

            {arrayField.state.value.map((_, index) => (
              <div key={index}> {/* index key for brevity: give rows an id and key on it when rows are reordered or removed */}
                <form.Field name={`contacts[${index}].label`}>
                  {(field) => (
                    <input
                      aria-label={`Label ${index + 1}`}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                    />
                  )}
                </form.Field>

                <form.Field name={`contacts[${index}].url`}>
                  {(field) => (
                    <input
                      aria-label={`URL ${index + 1}`}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                    />
                  )}
                </form.Field>

                <button type="button" onClick={() => arrayField.removeValue(index)}>
                  Remove
                </button>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => arrayField.moveValue(index, index - 1)}
                >
                  Move up
                </button>
              </div>
            ))}

            <button
              type="button"
              disabled={arrayField.state.value.length >= 5}
              onClick={() => arrayField.pushValue({ label: '', url: '' })}
            >
              Add contact
            </button>

            {arrayField.state.meta.errors.length > 0 && (
              <p role="alert">{arrayField.state.meta.errors.map((error) => error?.message).join(', ')}</p>
            )}
          </fieldset>
        )}
      </form.Field>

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

Compose the markup with shadcn/ui `Field`, `Input` and `Button` (see the `react-shadcn` skill) in a real project; the unstyled elements above only show the TanStack Form wiring.

## Best Practices

1. **Schema first**: define the array rules (`min`, `max`, per-item rules) in Zod and pass the schema to `validators`.
2. **Index paths**: address sub-fields with `` `contacts[${index}].label` `` so errors and values stay typed.
3. **Stable keys**: use an item id as `key` when rows can be reordered or removed in the middle (the index is acceptable only for append-only lists).
4. **Subscribe narrowly**: read `canSubmit` / `isSubmitting` through `form.Subscribe` instead of re-rendering the whole form.
5. **Accessibility**: give each input an `aria-label` or visible label and render array-level errors with `role="alert"`.

## Related Templates

- **[Zod Validation](../zod-validation.md)** - Schema validation with Zod/Yup
- **[Reactivity](../reactivity.md)** - Managing form state and subscriptions
- **[Nested Forms](./nested-form.md)** - Complex nested structures
- **[TanStack Form Basics](../tanstack-form-basics.md)** - Form hooks and state management
