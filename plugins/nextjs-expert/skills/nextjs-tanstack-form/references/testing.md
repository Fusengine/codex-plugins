---
name: testing
description: Testing TanStack Form components with React Testing Library
when-to-use: Writing unit and integration tests for forms
keywords: testing-library, vitest, userEvent, server-action, mock
priority: low
requires: basic-usage.md
related: server-actions.md
---

# Testing TanStack Form

Tests drive the rendered form like a user: type, tab, click. They need a DOM environment (`jsdom` or `happy-dom`) and `@testing-library/react` + `@testing-library/user-event`. There is no `form.getInputProps()`: the input is bound inside `<form.Field>`.

## Form Submission Testing

```tsx
// tests/submit.test.tsx
import { expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from '@tanstack/react-form'

function EmailForm({ onSubmit }: { onSubmit: (value: { email: string }) => void }) {
  const form = useForm({
    defaultValues: { email: '' },
    onSubmit: ({ value }) => onSubmit(value),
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
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>
      <button type="submit">Submit</button>
    </form>
  )
}

test('submits form with valid data', async () => {
  const onSubmit = vi.fn()
  render(<EmailForm onSubmit={onSubmit} />)

  await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
  await userEvent.click(screen.getByText('Submit'))

  await waitFor(() => {
    expect(onSubmit).toHaveBeenCalledWith({ email: 'test@example.com' })
  })
})
```

## Validation Error Testing

```tsx
// tests/validation.test.tsx
import '@testing-library/jest-dom/vitest'
import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from '@tanstack/react-form'

function ValidatedForm() {
  const form = useForm({
    defaultValues: { email: '' },
    validators: {
      onChange: ({ value }) => (value.email.includes('@') ? undefined : 'Invalid email'),
    },
  })

  return (
    <form>
      <form.Field name="email">
        {(field) => (
          <input
            aria-label="Email"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.errors}>
        {(errors) => (errors.length > 0 ? <p role="alert">{String(errors[0])}</p> : null)}
      </form.Subscribe>
    </form>
  )
}

test('displays validation errors', async () => {
  render(<ValidatedForm />)
  await userEvent.type(screen.getByLabelText('Email'), 'invalid')
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email')
})
```

`toHaveTextContent` comes from `@testing-library/jest-dom` (`import '@testing-library/jest-dom/vitest'` in the setup file).

## Mocking Server Actions

Mock the module that exports the action: a Server Action is an ordinary async function in a test.

```ts
// app/actions/submit-form.ts
'use server'

/** Stores the form values. */
export async function submitForm(value: { name: string }): Promise<{ success: boolean }> {
  return { success: value.name.length > 0 }
}
```

```tsx
// tests/server-action.test.tsx
import { expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from '@tanstack/react-form'
import { submitForm } from '@/app/actions/submit-form'

vi.mock('@/app/actions/submit-form', () => ({
  submitForm: vi.fn(async (_value: { name: string }) => ({ success: true })),
}))

function NameForm() {
  const form = useForm({
    defaultValues: { name: '' },
    onSubmit: async ({ value }) => {
      await submitForm(value)
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.Field name="name">
        {(field) => (
          <input
            aria-label="Name"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>
      <button type="submit">Save</button>
    </form>
  )
}

test('handles server action submission', async () => {
  render(<NameForm />)
  await userEvent.type(screen.getByLabelText('Name'), 'John')
  await userEvent.click(screen.getByText('Save'))

  await waitFor(() => {
    expect(submitForm).toHaveBeenCalledWith({ name: 'John' })
  })
})
```

A form wired to `useActionState` + `mergeForm` (see [client-form.md](client-form.md)) is tested the same way: render it, click the submit button and assert on the DOM; the action runs for real when it has no side effects, or is mocked as above.

## Async Validation Testing

```tsx
// tests/async-validation.test.tsx
import '@testing-library/jest-dom/vitest'
import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from '@tanstack/react-form'

const checkEmail = vi.fn(async (email: string) => (email === 'taken@example.com' ? 'Email taken' : undefined))

function AsyncForm() {
  const form = useForm({ defaultValues: { email: '' } })

  return (
    <form.Field
      name="email"
      asyncDebounceMs={0}
      validators={{ onChangeAsync: async ({ value }) => checkEmail(value) }}
    >
      {(field) => (
        <div>
          <input
            aria-label="Email"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
          />
          {field.state.meta.errors.map((error) => (
            <p key={error} role="alert">{error}</p>
          ))}
        </div>
      )}
    </form.Field>
  )
}

test('validates async field', async () => {
  render(<AsyncForm />)
  await userEvent.type(screen.getByLabelText('Email'), 'taken@example.com')

  // findBy* waits for the debounced async validator to settle
  expect(await screen.findByRole('alert')).toHaveTextContent('Email taken')
})
```

## Best Practices

- **Query by label or role**: `getByLabelText`, `getByRole('alert')`, never by class
- **Setup helper**: create `test-utils.tsx` with a render wrapper when several tests need the same providers
- **Mock API calls**: `vi.mock()` for Server Actions and API routes, `vi.stubGlobal('fetch', ...)` for `fetch`
- **Async validation**: use `findBy*` or `waitFor`; set `asyncDebounceMs={0}` in tests or wait for the debounce
- **Error messages**: assert via role queries (`role="alert"`)
