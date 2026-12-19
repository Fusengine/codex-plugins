---
name: TanStack Form Listeners Patterns
description: Form-level and field-level listeners with debouncing, auto-save, analytics and conditional submit, on @tanstack/react-form 1.x
---

# TanStack Form Listeners Patterns

Listeners run side effects when a form event happens. They never change validation and never block anything. Official guide: `guides/listeners` on tanstack.com/form.

| Level | Where | Events | Handler argument |
|-------|-------|--------|------------------|
| Form | `useForm({ listeners })` | `onMount`, `onSubmit` | `{ formApi }` (`onSubmit` also gets `meta`) |
| Form | `useForm({ listeners })` | `onChange`, `onBlur` (fired for every field) | `{ formApi, fieldApi }` |
| Field | `<form.Field listeners>` | `onChange`, `onBlur`, `onMount`, `onUnmount`, `onSubmit` | `{ value, fieldApi }` |

Debounce with `onChangeDebounceMs` / `onBlurDebounceMs` next to the handler. Read state with `formApi.state` (never `getState()`). Use `validators` (not listeners) when the result must show as a field error.

## 1. Form-Level Listeners (onMount, onChange, onSubmit)

```tsx
import { useForm } from '@tanstack/react-form';

interface FormData {
  email: string;
  name: string;
  acceptTerms: boolean;
}

const defaultValues: FormData = { email: '', name: '', acceptTerms: false };

/**
 * Form-level listeners: log the mount, suggest an email from the name,
 * and report the submit.
 */
export function FormLevelListenersExample() {
  const form = useForm({
    defaultValues,
    listeners: {
      onMount: ({ formApi }) => {
        console.log('Form mounted', formApi.state.values);
      },
      onChange: ({ formApi, fieldApi }) => {
        // fieldApi is the field that triggered the event
        console.log('Changed:', fieldApi.name, fieldApi.state.value);

        const { name, email } = formApi.state.values;
        if (fieldApi.name === 'name' && name && !email) {
          formApi.setFieldValue('email', `${name.toLowerCase()}@example.com`);
        }
      },
      onChangeDebounceMs: 300,
      onSubmit: ({ formApi }) => {
        console.log('Submitting', formApi.state.values);
      },
    },
    onSubmit: async ({ value }) => {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
      if (!response.ok) throw new Error('Request failed');
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="name">
        {(field) => (
          <input
            name={field.name}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            placeholder="Name"
          />
        )}
      </form.Field>

      <form.Field name="email">
        {(field) => (
          <input
            name={field.name}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            placeholder="Email"
          />
        )}
      </form.Field>

      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## 2. Field-Level Listeners

```tsx
import { useState } from 'react';
import { useForm } from '@tanstack/react-form';

interface UserFormData {
  username: string;
  password: string;
  confirmPassword: string;
}

const defaultValues: UserFormData = { username: '', password: '', confirmPassword: '' };

/** Asks the API whether a username is free. */
async function checkUsernameAvailability(username: string): Promise<boolean> {
  const response = await fetch(`/api/check-username?username=${encodeURIComponent(username)}`);
  const data: { available: boolean } = await response.json();
  return data.available;
}

/**
 * Field listeners: onMount / onUnmount for setup and cleanup, a debounced
 * onChange for an availability hint, and onChangeListenTo to keep the
 * confirmation field in sync with the password.
 */
export function FieldLevelListenersExample() {
  const [availability, setAvailability] = useState<'unknown' | 'free' | 'taken'>('unknown');
  const form = useForm({ defaultValues });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field
        name="username"
        listeners={{
          onMount: () => console.log('Username field mounted'),
          onUnmount: () => console.log('Username field unmounted'),
          onChangeDebounceMs: 500,
          onChange: async ({ value }) => {
            if (value.length < 3) {
              setAvailability('unknown');
              return;
            }
            const free = await checkUsernameAvailability(value);
            setAvailability(free ? 'free' : 'taken');
          },
        }}
      >
        {(field) => (
          <div>
            <input
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Username"
            />
            <span>{availability === 'unknown' ? '' : availability}</span>
          </div>
        )}
      </form.Field>

      <form.Field name="password">
        {(field) => (
          <input
            type="password"
            name={field.name}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            placeholder="Password"
          />
        )}
      </form.Field>

      {/* Re-validated whenever the password changes: no listener needed */}
      <form.Field
        name="confirmPassword"
        validators={{
          onChangeListenTo: ['password'],
          onChange: ({ value, fieldApi }) =>
            value !== fieldApi.form.getFieldValue('password')
              ? 'Passwords must match'
              : undefined,
        }}
      >
        {(field) => (
          <div>
            <input
              type="password"
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Confirm password"
            />
            {field.state.meta.errors.map((error) => (
              <span key={error} className="error">{error}</span>
            ))}
          </div>
        )}
      </form.Field>

      <button type="submit">Register</button>
    </form>
  );
}
```

---

## 3. Debounced Auto-Save

```tsx
import { useState } from 'react';
import { useForm } from '@tanstack/react-form';

interface DraftData {
  title: string;
  content: string;
}

const defaultValues: DraftData = { title: '', content: '' };

/**
 * Auto-save with a form-level debounced listener: one save per pause in
 * typing, whichever field changed, with no timer to manage.
 */
export function DebouncedAutoSaveForm() {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const form = useForm({
    defaultValues,
    listeners: {
      onChangeDebounceMs: 1500,
      onChange: async ({ formApi }) => {
        if (!formApi.state.isDirty) return;
        setStatus('saving');
        try {
          const response = await fetch('/api/drafts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formApi.state.values),
          });
          setStatus(response.ok ? 'saved' : 'error');
        } catch {
          setStatus('error');
        }
      },
    },
  });

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <form.Field name="title">
        {(field) => (
          <input
            name={field.name}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            placeholder="Title"
          />
        )}
      </form.Field>

      <form.Field name="content">
        {(field) => (
          <textarea
            name={field.name}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            placeholder="Content"
          />
        )}
      </form.Field>

      <p role="status">{status === 'idle' ? '' : status}</p>
    </form>
  );
}
```

---

## 4. Analytics / Logging

```tsx
import { useForm } from '@tanstack/react-form';

interface AnalyticsData {
  firstName: string;
  email: string;
  industry: string;
}

const defaultValues: AnalyticsData = { firstName: '', email: '', industry: '' };

/** Sends one analytics event; replace with your analytics client. */
function track(event: string, data: Record<string, unknown>): void {
  void fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, data, at: new Date().toISOString() }),
  });
}

/**
 * Tracks meaningful events only: mount, field blur (not every keystroke),
 * and submit.
 */
export function AnalyticsForm() {
  const form = useForm({
    defaultValues,
    listeners: {
      onMount: () => track('form_viewed', { form: 'lead' }),
      onBlur: ({ fieldApi }) =>
        track('field_completed', {
          field: fieldApi.name,
          valid: fieldApi.state.meta.isValid,
        }),
      onSubmit: ({ formApi }) =>
        track('form_submitted', { dirty: formApi.state.isDirty }),
    },
    onSubmit: async ({ value }) => {
      console.log('Lead created', value);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field
        name="firstName"
        validators={{
          onChange: ({ value }) => (value ? undefined : 'First name is required'),
        }}
      >
        {(field) => (
          <div>
            <input
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="First name"
            />
            {field.state.meta.errors.map((error) => (
              <span key={error}>{error}</span>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field name="email">
        {(field) => (
          <input
            name={field.name}
            type="email"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            placeholder="Email"
          />
        )}
      </form.Field>

      <button type="submit">Send</button>
    </form>
  );
}
```

---

## 5. Conditional Submit on Valid State

```tsx
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.email('Invalid email'),
  password: z.string().min(8, 'At least 8 characters'),
  acceptTerms: z.boolean().refine((value) => value, 'You must accept the terms'),
});

type SignupData = z.infer<typeof signupSchema>;

const defaultValues: SignupData = { email: '', password: '', acceptTerms: false };

/**
 * The submit button follows `canSubmit` and `isSubmitting` through
 * form.Subscribe: no manual validity check, no extra state.
 */
export function ConditionalSubmitForm() {
  const form = useForm({
    defaultValues,
    validators: { onChange: signupSchema },
    onSubmit: async ({ value }) => {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
      if (!response.ok) throw new Error('Signup failed');
      form.reset();
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="email">
        {(field) => (
          <div>
            <input
              name={field.name}
              type="email"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Email"
            />
            {field.state.meta.isTouched &&
              field.state.meta.errors.map((error) => (
                <span key={error?.message}>{error?.message}</span>
              ))}
          </div>
        )}
      </form.Field>

      <form.Field name="password">
        {(field) => (
          <div>
            <input
              name={field.name}
              type="password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Password"
            />
            {field.state.meta.isTouched &&
              field.state.meta.errors.map((error) => (
                <span key={error?.message}>{error?.message}</span>
              ))}
          </div>
        )}
      </form.Field>

      <form.Field name="acceptTerms">
        {(field) => (
          <label>
            <input
              type="checkbox"
              name={field.name}
              checked={field.state.value}
              onChange={(e) => field.handleChange(e.target.checked)}
            />
            I accept the terms
          </label>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit || isSubmitting}>
            {isSubmitting ? 'Signing up...' : 'Sign up'}
          </button>
        )}
      </form.Subscribe>
    </form>
  );
}
```

---

## Key Patterns Summary

| Pattern | Use Case | Key API |
|---------|----------|---------|
| **Form-level listeners** | Tracking, cross-field updates | `useForm({ listeners: { onMount, onChange, onBlur, onSubmit } })` |
| **Field-level listeners** | Side effect of one field (reset another, fetch a hint) | `<form.Field listeners={{ onChange }}>` |
| **Debounced auto-save** | Persistence without API spam | `onChangeDebounceMs` |
| **Analytics / logging** | Behaviour tracking | `onBlur`, `onSubmit` listeners |
| **Conditional submit** | Disable the button while invalid | `form.Subscribe` on `canSubmit` |

## Best Practices

1. **Listeners are for side effects**: a result that must show as an error belongs in `validators`.
2. **Debounce** network calls with `onChangeDebounceMs` (300-2000 ms).
3. **Read the form with `formApi.state`**, never `getState()` (it does not exist).
4. **Do not write the field you listen to** from its own `onChange` listener: it re-triggers the listener.
5. **Clean up in `onUnmount`**: the return value of `onMount` is ignored.
6. **Track meaningful events** (blur, submit), not every keystroke.
7. **Handle API failures** inside the listener (try/catch or `.catch`) so they do not become unhandled rejections.
