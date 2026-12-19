---
title: Conditional Field Rendering
description: Show/hide form fields based on user selections with TanStack Form and a Zod superRefine schema
keywords:
  - conditional fields
  - form.Subscribe
  - radio buttons
  - dropdown selections
  - dynamic validation
  - payment methods
category: Form Patterns
level: intermediate
---

# Conditional Field Rendering with TanStack Form

Template for rendering fields conditionally based on another field's value, with validation that only applies to the visible fields.

## Pattern Overview

- Watch one value with `form.Subscribe` and a narrow `selector`, so only the conditional block re-renders.
- Validate with one Zod schema whose `superRefine` only checks the active branch: hidden fields never block submit.
- Reset the branch fields when the condition changes (optional but recommended).

Sources: https://tanstack.com/form/latest/docs/framework/react/guides/reactivity and https://zod.dev/api#superrefine

## Example: Payment Method Form

```tsx
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

/** Flat shape used by the form: every branch field exists, only the active one is validated. */
const paymentSchema = z
  .object({
    method: z.enum(['card', 'bank', 'paypal']),
    cardNumber: z.string(),
    iban: z.string(),
    paypalEmail: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.method === 'card' && !/^\d{16}$/.test(value.cardNumber)) {
      ctx.addIssue({ code: 'custom', path: ['cardNumber'], message: 'Card number must have 16 digits' })
    }
    if (value.method === 'bank' && value.iban.length < 15) {
      ctx.addIssue({ code: 'custom', path: ['iban'], message: 'IBAN is too short' })
    }
    if (value.method === 'paypal' && !z.email().safeParse(value.paypalEmail).success) {
      ctx.addIssue({ code: 'custom', path: ['paypalEmail'], message: 'Invalid email address' })
    }
  })

type PaymentValues = z.infer<typeof paymentSchema>

const defaultValues: PaymentValues = { method: 'card', cardNumber: '', iban: '', paypalEmail: '' }

/**
 * Payment form whose visible fields depend on the selected method.
 *
 * @param onPay - Called with the validated values on submit
 */
export function PaymentForm({ onPay }: { onPay: (values: PaymentValues) => Promise<void> }) {
  const form = useForm({
    defaultValues,
    validators: { onChange: paymentSchema },
    onSubmit: async ({ value }) => onPay(value),
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <form.Field name="method">
        {(field) => (
          <select
            aria-label="Payment method"
            value={field.state.value}
            onChange={(event) => {
              field.handleChange(event.target.value as PaymentValues['method'])
              form.resetField('cardNumber')
              form.resetField('iban')
              form.resetField('paypalEmail')
            }}
          >
            <option value="card">Card</option>
            <option value="bank">Bank transfer</option>
            <option value="paypal">PayPal</option>
          </select>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.values.method}>
        {(method) => (
          <>
            {method === 'card' && (
              <form.Field name="cardNumber">
                {(field) => (
                  <input
                    aria-label="Card number"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                )}
              </form.Field>
            )}
            {method === 'bank' && (
              <form.Field name="iban">
                {(field) => (
                  <input
                    aria-label="IBAN"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                )}
              </form.Field>
            )}
            {method === 'paypal' && (
              <form.Field name="paypalEmail">
                {(field) => (
                  <input
                    aria-label="PayPal email"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                )}
              </form.Field>
            )}
          </>
        )}
      </form.Subscribe>

      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit}>
            {isSubmitting ? 'Paying...' : 'Pay'}
          </button>
        )}
      </form.Subscribe>
    </form>
  )
}
```

Use shadcn/ui `Field`, `Select` and `Input` (see the `react-shadcn` skill) for the real markup, and render `field.state.meta.errors` next to each input (as in `nested-form.md`) so a disabled submit button always has a visible reason.

## Tips

- **Validate conditionally**: `superRefine` adds issues only for the active branch, so hidden fields never block submit.
- **Clear hidden values**: `form.resetField(name)` returns a hidden field to its default.
- **Narrow selectors**: select the single value you branch on, never the whole `state`.
- **Test all paths**: exercise every branch, including switching back and forth.

## Related Templates

- [Basic Form Setup](./basic-form.md)
- [Zod Validation](../zod-validation.md)
- [Dynamic Field Arrays](./dynamic-fields.md)
