---
name: accessibility-audit
description: Complete accessibility test suite with axe-core
keywords: a11y, accessibility, axe, wcag, keyboard, aria
---

# Accessibility Audit Template

## axe-core Setup

```typescript
// vitest.setup.ts
import { expect } from 'vitest'
import * as axeMatchers from 'vitest-axe/matchers'

expect.extend(axeMatchers)
```

`vitest-axe/extend-expect` is not usable with Vitest 5: its runtime file is empty and its types target the old global `Vi` namespace. Register the matchers with `expect.extend` and type them with a declaration file:

```typescript
// vitest-axe.d.ts
import type { AxeMatchers } from 'vitest-axe/matchers'

declare module 'vitest' {
  interface Assertion extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
```

`toHaveTextContent` and `toHaveFocus` below come from `@testing-library/jest-dom/vitest` (import it in the same setup file). axe runs on the DOM of jsdom or happy-dom, which has no layout: the `color-contrast` rule cannot be evaluated there (use a real browser run, for example Playwright with `@axe-core/playwright`, for contrast).

---

## Component A11y Audit

```typescript
// src/components/__tests__/Button.a11y.test.tsx
import { render } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
import { Button } from '../Button'

describe('Button accessibility', () => {
  it('has no violations', async () => {
    const { container } = render(<Button>Click me</Button>)

    const results = await axe(container)

    expect(results).toHaveNoViolations()
  })

  it('has no violations when disabled', async () => {
    const { container } = render(<Button disabled>Disabled</Button>)

    const results = await axe(container)

    expect(results).toHaveNoViolations()
  })

  it('has no violations with icon', async () => {
    const { container } = render(
      <Button aria-label="Settings">
        <SettingsIcon />
      </Button>
    )

    const results = await axe(container)

    expect(results).toHaveNoViolations()
  })
})
```

---

## Form A11y Audit

```typescript
describe('LoginForm accessibility', () => {
  it('has no violations', async () => {
    const { container } = render(<LoginForm />)

    const results = await axe(container)

    expect(results).toHaveNoViolations()
  })

  it('has no violations with errors', async () => {
    const user = userEvent.setup()
    const { container } = render(<LoginForm />)

    // Trigger validation errors
    await user.click(screen.getByRole('button', { name: /submit/i }))

    const results = await axe(container)

    expect(results).toHaveNoViolations()
  })
})
```

---

## Keyboard Navigation Tests

```typescript
describe('Modal keyboard navigation', () => {
  it('traps focus inside modal', async () => {
    const user = userEvent.setup()

    render(<Modal isOpen onClose={vi.fn()} />)

    const closeButton = screen.getByRole('button', { name: /close/i })
    const confirmButton = screen.getByRole('button', { name: /confirm/i })
    const cancelButton = screen.getByRole('button', { name: /cancel/i })

    // Tab through all focusable elements
    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.tab()
    expect(confirmButton).toHaveFocus()

    await user.tab()
    expect(cancelButton).toHaveFocus()

    // Tab wraps back to first element
    await user.tab()
    expect(closeButton).toHaveFocus()
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(<Modal isOpen onClose={onClose} />)

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalled()
  })

  it('returns focus to trigger on close', async () => {
    const user = userEvent.setup()

    render(<ModalWithTrigger />)

    const trigger = screen.getByRole('button', { name: /open modal/i })

    await user.click(trigger)
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(trigger).toHaveFocus()
  })
})
```

---

## ARIA Live Region Tests

```typescript
describe('Notification accessibility', () => {
  it('announces new notifications', async () => {
    const user = userEvent.setup()

    render(<NotificationArea />)

    await user.click(screen.getByRole('button', { name: /notify/i }))

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Notification sent')
  })

  it('error has alert role', () => {
    render(<ErrorMessage message="Something went wrong" />)

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
  })
})
```

---

## Color Contrast Test

In jsdom or happy-dom axe reports `color-contrast` as incomplete (no layout, no computed colors), so the assertions below pass without checking contrast. Run them in a real browser (Vitest browser mode or Playwright) to enforce it.

```typescript
describe('Theme accessibility', () => {
  it('light theme has sufficient contrast', async () => {
    const { container } = render(
      <ThemeProvider theme="light">
        <Card title="Test" description="Description" />
      </ThemeProvider>
    )

    const results = await axe(container)

    expect(results).toHaveNoViolations()
  })

  it('dark theme has sufficient contrast', async () => {
    const { container } = render(
      <ThemeProvider theme="dark">
        <Card title="Test" description="Description" />
      </ThemeProvider>
    )

    const results = await axe(container)

    expect(results).toHaveNoViolations()
  })
})
```
