---
name: "TanStack Form Linked Fields Patterns"
description: "Working examples for dependent fields with TanStack Form v1: onChangeListenTo, listeners, cross-field schema validation, derived values and conditional fields"
---

# TanStack Form Linked Fields Patterns

Patterns for interdependent fields with `@tanstack/react-form` 1.x. Official guides: `guides/linked-fields` and `guides/listeners` on tanstack.com/form.

Three tools cover every case:

| Need | Tool |
|------|------|
| Re-run field B's validation when field A changes | `validators={{ onChangeListenTo: ['a'], onChange }}` on B |
| Change field B (reset, copy, compute) when field A changes | `listeners={{ onChange }}` on A |
| Validate a relation between fields in one place | one Standard Schema (`z.object(...).refine(...)`) in the form `validators` |

Read another field with `fieldApi.form.getFieldValue('name')` inside a field validator, or `form.getFieldValue('name')` elsewhere. Render values that depend on other fields with `form.Subscribe` (never copy them into `useState`).

Errors from a Standard Schema validator are issue objects: render `error?.message`. Errors from a function validator are the strings it returned.

## Pattern 1: Password Confirmation (onChangeListenTo)

```tsx
import { useForm } from '@tanstack/react-form';

interface PasswordFormData {
  password: string;
  confirmPassword: string;
}

const defaultValues: PasswordFormData = { password: '', confirmPassword: '' };

/**
 * Password form: the confirmation is re-validated when the password changes,
 * so editing the first field after the second never leaves a stale error.
 */
export function PasswordForm() {
  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      console.log('Password set', value.password.length);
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
        name="password"
        validators={{
          onChange: ({ value }) =>
            value.length < 8 ? 'Password must be at least 8 characters' : undefined,
        }}
      >
        {(field) => (
          <div>
            <label htmlFor={field.name}>Password</label>
            <input
              id={field.name}
              name={field.name}
              type="password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <p key={error} role="alert">{error}</p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field
        name="confirmPassword"
        validators={{
          onChangeListenTo: ['password'],
          onChange: ({ value, fieldApi }) =>
            value !== fieldApi.form.getFieldValue('password')
              ? 'Passwords do not match'
              : undefined,
        }}
      >
        {(field) => (
          <div>
            <label htmlFor={field.name}>Confirm password</label>
            <input
              id={field.name}
              name={field.name}
              type="password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.map((error) => (
              <p key={error} role="alert">{error}</p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.canSubmit}>
        {(canSubmit) => (
          <button type="submit" disabled={!canSubmit}>
            Save password
          </button>
        )}
      </form.Subscribe>
    </form>
  );
}
```

`onBlurListenTo` does the same for blur events.

## Pattern 2: Country / Province (listeners reset a dependent field)

```tsx
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';

/** Province data mapped by country code */
const PROVINCES: Record<string, string[]> = {
  CA: ['Alberta', 'British Columbia', 'Ontario', 'Quebec'],
  US: ['California', 'Texas', 'New York'],
  MX: ['Jalisco', 'Guanajuato'],
};

const locationSchema = z.object({
  country: z.string().min(1, 'Country is required'),
  province: z.string().min(1, 'Province is required'),
});

type LocationFormData = z.infer<typeof locationSchema>;

const defaultValues: LocationFormData = { country: '', province: '' };

/**
 * Location form: changing the country clears the province, whose options
 * come from the current country.
 */
export function CountryProvinceForm() {
  const form = useForm({
    defaultValues,
    validators: { onChange: locationSchema },
    onSubmit: async ({ value }) => {
      console.log('Location submitted:', value);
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
        name="country"
        listeners={{
          onChange: () => {
            form.setFieldValue('province', '');
          },
        }}
      >
        {(field) => (
          <div>
            <label htmlFor={field.name}>Country</label>
            <select
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            >
              <option value="">Select a country</option>
              {Object.keys(PROVINCES).map((code) => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.values.country}>
        {(country) => (
          <form.Field name="province">
            {(field) => (
              <div>
                <label htmlFor={field.name}>Province</label>
                <select
                  id={field.name}
                  name={field.name}
                  disabled={!country}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                >
                  <option value="">Select a province</option>
                  {(PROVINCES[country] ?? []).map((province) => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
                {field.state.meta.isTouched &&
                  field.state.meta.errors.map((error) => (
                    <p key={error?.message} role="alert">{error?.message}</p>
                  ))}
              </div>
            )}
          </form.Field>
        )}
      </form.Subscribe>

      <button type="submit">Save location</button>
    </form>
  );
}
```

## Pattern 3: Start Date / End Date (cross-field schema)

```tsx
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';

/**
 * The relation lives in one schema. `path` puts the issue on the end date
 * field, and the form validator re-checks every field on each change.
 */
const dateRangeSchema = z
  .object({
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
  })
  .refine(
    (data) => !data.startDate || !data.endDate || data.startDate < data.endDate,
    { message: 'End date must be after start date', path: ['endDate'] },
  );

type DateRangeFormData = z.infer<typeof dateRangeSchema>;

const defaultValues: DateRangeFormData = { startDate: '', endDate: '' };

/** Date range form with a form-level Standard Schema validator. */
export function DateRangeForm() {
  const form = useForm({
    defaultValues,
    validators: { onChange: dateRangeSchema },
    onSubmit: async ({ value }) => {
      console.log('Range submitted:', value);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="startDate">
        {(field) => (
          <div>
            <label htmlFor={field.name}>Start date</label>
            <input
              id={field.name}
              name={field.name}
              type="date"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </div>
        )}
      </form.Field>

      <form.Field name="endDate">
        {(field) => (
          <div>
            <label htmlFor={field.name}>End date</label>
            <input
              id={field.name}
              name={field.name}
              type="date"
              min={form.getFieldValue('startDate')}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.isTouched &&
              field.state.meta.errors.map((error) => (
                <p key={error?.message} role="alert">{error?.message}</p>
              ))}
          </div>
        )}
      </form.Field>

      <button type="submit">Save range</button>
    </form>
  );
}
```

## Pattern 4: Derived Value (read other fields, do not store them)

```tsx
import { useForm } from '@tanstack/react-form';

interface PricingFormData {
  basePrice: number;
  discount: number;
  taxRate: number;
}

const defaultValues: PricingFormData = { basePrice: 100, discount: 10, taxRate: 20 };

/**
 * Pricing form: the final price is computed from the form values on render.
 * Storing it in a field would need a listener on every input and can drift.
 */
export function PricingForm() {
  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      console.log('Pricing submitted:', value);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      {(['basePrice', 'discount', 'taxRate'] as const).map((name) => (
        <form.Field
          key={name}
          name={name}
          validators={{
            onChange: ({ value }) => (value < 0 ? 'Must be 0 or more' : undefined),
          }}
        >
          {(field) => (
            <div>
              <label htmlFor={field.name}>{field.name}</label>
              <input
                id={field.name}
                name={field.name}
                type="number"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.valueAsNumber || 0)}
              />
              {field.state.meta.errors.map((error) => (
                <p key={error} role="alert">{error}</p>
              ))}
            </div>
          )}
        </form.Field>
      ))}

      <form.Subscribe selector={(state) => state.values}>
        {({ basePrice, discount, taxRate }) => {
          const discounted = basePrice * (1 - discount / 100);
          const final = discounted * (1 + taxRate / 100);
          return <output aria-label="Final price">{final.toFixed(2)}</output>;
        }}
      </form.Subscribe>

      <button type="submit">Save pricing</button>
    </form>
  );
}
```

## Pattern 5: Conditional Fields (enable, disable, clear)

```tsx
import { useForm } from '@tanstack/react-form';

interface ShippingFormData {
  useDefaultAddress: boolean;
  address: string;
  city: string;
}

const defaultValues: ShippingFormData = {
  useDefaultAddress: true,
  address: '',
  city: '',
};

/**
 * Shipping form: the checkbox enables the address fields and clears them
 * when the saved address is used again.
 */
export function ShippingForm() {
  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      console.log('Shipping submitted:', value);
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
        name="useDefaultAddress"
        listeners={{
          onChange: ({ value }) => {
            if (value) {
              form.resetField('address');
              form.resetField('city');
            }
          },
        }}
      >
        {(field) => (
          <label>
            <input
              type="checkbox"
              name={field.name}
              checked={field.state.value}
              onChange={(e) => field.handleChange(e.target.checked)}
            />
            Use my saved address
          </label>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.values.useDefaultAddress}>
        {(useDefault) => (
          <>
            <form.Field
              name="address"
              validators={{
                onChangeListenTo: ['useDefaultAddress'],
                onChange: ({ value, fieldApi }) =>
                  !fieldApi.form.getFieldValue('useDefaultAddress') && !value
                    ? 'Address is required'
                    : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label htmlFor={field.name}>Address</label>
                  <input
                    id={field.name}
                    name={field.name}
                    disabled={useDefault}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  {field.state.meta.errors.map((error) => (
                    <p key={error} role="alert">{error}</p>
                  ))}
                </div>
              )}
            </form.Field>

            <form.Field name="city">
              {(field) => (
                <div>
                  <label htmlFor={field.name}>City</label>
                  <input
                    id={field.name}
                    name={field.name}
                    disabled={useDefault}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
          </>
        )}
      </form.Subscribe>

      <button type="submit">Save shipping</button>
    </form>
  );
}
```

## Key Concepts

### Reading another field

```ts
// Inside a field validator
onChange: ({ value, fieldApi }) =>
  value !== fieldApi.form.getFieldValue('password') ? 'Passwords do not match' : undefined

// Anywhere else
const country = form.getFieldValue('country');
```

### Linked validation

`onChangeListenTo` / `onBlurListenTo` re-run the validator of the field that declares them when a listed field changes or blurs. A form-level schema re-validates all fields on every change and needs no link.

### Dependent resets

```ts
<form.Field name="country" listeners={{ onChange: () => form.setFieldValue('province', '') }} />
```

`form.resetField('name')` restores a field's default value and clears its touched and error state.

### Typing a form passed as a prop

Never write `FormApi<T>` or `ReturnType<typeof useForm<T>>`. A display-only child takes `field: AnyFieldApi`; a child that renders fields of a typed form uses `withForm` from `createFormHook` (see `form-composition.md`, section 5). A custom hook that wraps `useForm` also works: type the prop as `ReturnType<typeof useMyForm>` (see `reactivity-form.md`).
