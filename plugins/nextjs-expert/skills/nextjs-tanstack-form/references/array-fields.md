---
name: array-fields
description: Dynamic field arrays for lists, invitations, and repeating inputs
when-to-use: Building forms with dynamic add/remove fields like guests, items, addresses
keywords: mode array, pushValue, removeValue, insertValue, swapValues, moveValue
priority: medium
requires: field-api.md
related: multi-step-form.md
---

# Array Fields

Official guide: https://tanstack.com/form/latest/docs/framework/react/guides/arrays

## Form.Field with mode="array"

Put `mode="array"` on the parent field. Its render argument carries the array helpers, and every item is a sub-field addressed with brackets: `guests[0].name`, never `guests.0.name`.

```tsx
// components/GuestListForm.tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const guestsSchema = z.object({
  guests: z
    .array(z.object({ name: z.string().min(1, 'Name required'), email: z.email('Invalid email') }))
    .min(1, 'Add at least one guest'),
})

type GuestsValues = z.infer<typeof guestsSchema>

/**
 * Dynamic guests form with array field management.
 *
 * @param onSave - Called with the validated guests on submit
 */
export function GuestListForm({ onSave }: { onSave: (values: GuestsValues) => Promise<void> }) {
  const form = useForm({
    defaultValues: { guests: [{ name: '', email: '' }] } satisfies GuestsValues,
    validators: { onChange: guestsSchema },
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
      <form.Field name="guests" mode="array">
        {(guests) => (
          <div>
            {guests.state.value.map((_, i) => (
              <div key={i}>
                <form.Field name={`guests[${i}].name`}>
                  {(field) => (
                    <input
                      aria-label={`Guest name ${i + 1}`}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  )}
                </form.Field>
                <form.Field name={`guests[${i}].email`}>
                  {(field) => (
                    <input
                      aria-label={`Guest email ${i + 1}`}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  )}
                </form.Field>
                <button type="button" onClick={() => guests.removeValue(i)}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={() => guests.pushValue({ name: '', email: '' })}>
              Add Guest
            </button>
            {guests.state.meta.errors.map((error) => (
              <p key={error?.message} role="alert">{error?.message}</p>
            ))}
          </div>
        )}
      </form.Field>
      <button type="submit">Submit</button>
    </form>
  )
}
```

`key={i}` is fine for append-only lists. When rows are reordered or removed in the middle, store an `id` in each item and key on it.

## Array Field Methods

On the array field (`guests` above):

| Method | Effect |
|--------|--------|
| `pushValue(item)` | Append an item |
| `insertValue(index, item)` | Insert at a position |
| `replaceValue(index, item)` | Replace the item at a position |
| `removeValue(index)` | Delete the item |
| `swapValues(a, b)` | Swap two items |
| `moveValue(from, to)` | Move an item |
| `clearValues()` | Empty the array |

```tsx
// components/GuestActions.tsx
'use client'

import { useForm } from '@tanstack/react-form'

export function GuestActions() {
  const form = useForm({ defaultValues: { guests: [{ name: 'Ada' }, { name: 'Alan' }] } })

  return (
    <>
      <button type="button" onClick={() => form.insertFieldValue('guests', 1, { name: 'Grace' })}>Insert</button>
      <button type="button" onClick={() => form.swapFieldValues('guests', 0, 1)}>Swap</button>
      <button type="button" onClick={() => form.moveFieldValues('guests', 2, 0)}>Move</button>
      <button type="button" onClick={() => form.removeFieldValue('guests', 2)}>Remove</button>
      <button type="button" onClick={() => form.pushFieldValue('guests', { name: '' })}>Push</button>
    </>
  )
}
```

The form-level twins (`pushFieldValue`, `insertFieldValue`, `removeFieldValue`, `swapFieldValues`, `moveFieldValues`) take the array name first and work from outside the field, for example from a toolbar.

## Nested Field Access

A nested value is a sub-field with its own validators and meta. Read a value outside a field with `form.getFieldValue('guests[0].name')`, or subscribe to it with `form.Subscribe` and a selector (see [performance.md](performance.md)).
