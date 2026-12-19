---
name: multi-step-form
description: Multi-step wizard forms with step validation and state persistence
when-to-use: Building checkout flows, signup wizards, onboarding forms
keywords: wizard, steps, multi-step, session-storage, step-validation
priority: medium
requires: basic-usage.md
related: array-fields.md
---

# Multi-Step Form Wizard

## Overview

One `useForm` holds the values of every step, so going back never loses data. Each step declares the fields it shows; **Next** validates only those fields with `form.validateField`, and the final submit validates the fields of the last step. The wizard keeps only the current step index in `useState`.

There is no step API in TanStack Form: do not return errors from `onSubmit` (its return value is ignored).

## Step definitions

```ts
// lib/forms/checkout-steps.ts
import { z } from 'zod'

export const checkoutSchema = z.object({
  firstName: z.string().min(1, 'Required'),
  email: z.email('Invalid email'),
  street: z.string().min(1, 'Required'),
  zipCode: z.string().regex(/^\d{5}$/, 'Must be 5 digits'),
})

export type CheckoutValues = z.infer<typeof checkoutSchema>

export const checkoutDefaults: CheckoutValues = { firstName: '', email: '', street: '', zipCode: '' }

/** Fields shown by each step, in order. */
export const checkoutSteps: ReadonlyArray<ReadonlyArray<keyof CheckoutValues>> = [
  ['firstName', 'email'],
  ['street', 'zipCode'],
]
```

## Session Persistence

The draft is restored after hydration (never while rendering, which would not match the server HTML) and cleared on completion:

```ts
// lib/forms/draft-storage.ts
/**
 * Reads a saved form draft.
 *
 * @param key - sessionStorage key
 * @returns The parsed draft, or null when there is none
 */
export function readDraft<T>(key: string): T | null {
  const raw = sessionStorage.getItem(key)
  return raw ? (JSON.parse(raw) as T) : null
}

/** Saves a form draft. */
export function writeDraft(key: string, value: unknown): void {
  sessionStorage.setItem(key, JSON.stringify(value))
}

/** Removes a saved draft. */
export function clearDraft(key: string): void {
  sessionStorage.removeItem(key)
}
```

## Form Component

```tsx
// components/CheckoutWizard.tsx
'use client'

import { useEffect, useState } from 'react'
import { useForm, type AnyFieldApi } from '@tanstack/react-form'
import { checkoutDefaults, checkoutSchema, checkoutSteps, type CheckoutValues } from '@/lib/forms/checkout-steps'
import { clearDraft, readDraft, writeDraft } from '@/lib/forms/draft-storage'

const STORAGE_KEY = 'checkout'
const { shape } = checkoutSchema // one value schema per field

function TextInput({ field, label }: { field: AnyFieldApi; label: string }) {
  return (
    <div>
      <label htmlFor={field.name}>{label}</label>
      <input
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
      />
      {field.state.meta.errors.map((error) => (
        <p key={error?.message} role="alert">{error?.message}</p>
      ))}
    </div>
  )
}

/**
 * Two-step checkout wizard.
 *
 * @param onComplete - Called with every value when the last step validates
 */
export function CheckoutWizard({ onComplete }: { onComplete: (value: CheckoutValues) => Promise<void> }) {
  const [step, setStep] = useState(0)
  const isLastStep = step === checkoutSteps.length - 1

  const form = useForm({
    defaultValues: checkoutDefaults,
    onSubmit: async ({ value }) => {
      await onComplete(value)
      clearDraft(STORAGE_KEY)
    },
  })

  useEffect(() => {
    const draft: CheckoutValues | null = readDraft(STORAGE_KEY)
    if (draft) form.reset(draft, { keepDefaultValues: true }) // without it the draft becomes the default and a re-render wipes it
  }, [form])

  async function next() {
    // Validate only the fields of the current step
    const results = await Promise.all(checkoutSteps[step].map((name) => form.validateField(name, 'submit')))
    if (results.some((errors) => errors.length > 0)) return
    writeDraft(STORAGE_KEY, form.state.values)
    setStep((current) => current + 1)
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (isLastStep) void form.handleSubmit()
        else void next()
      }}
    >
      {step === 0 && (
        <>
          <form.Field name="firstName" validators={{ onChange: shape.firstName }}>
            {(field) => <TextInput field={field} label="First name" />}
          </form.Field>
          <form.Field name="email" validators={{ onChange: shape.email }}>
            {(field) => <TextInput field={field} label="Email" />}
          </form.Field>
        </>
      )}
      {step === 1 && (
        <>
          <form.Field name="street" validators={{ onChange: shape.street }}>
            {(field) => <TextInput field={field} label="Street" />}
          </form.Field>
          <form.Field name="zipCode" validators={{ onChange: shape.zipCode }}>
            {(field) => <TextInput field={field} label="ZIP code" />}
          </form.Field>
        </>
      )}

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <div>
            {step > 0 && !isSubmitting && (
              <button type="button" onClick={() => setStep((current) => current - 1)}>
                Previous
              </button>
            )}
            <button type="submit" disabled={isSubmitting}>
              {isLastStep ? 'Complete' : 'Next'}
            </button>
          </div>
        )}
      </form.Subscribe>
    </form>
  )
}
```

## Notes

- Validators sit on the fields (`checkoutSchema.shape.<name>`), so each step is checked by the fields it mounts. `validateField(name, 'submit')` runs the validators of that field and returns its errors.
- Only mounted fields validate on the final `handleSubmit`: earlier steps were checked by **Next**. The Server Action that stores the order validates the whole schema again.
- Values of fields on other steps stay in the form: the final `handleSubmit` receives all of them.
- Do not store card numbers or other secrets in `sessionStorage`; keep sensitive steps out of the draft.
