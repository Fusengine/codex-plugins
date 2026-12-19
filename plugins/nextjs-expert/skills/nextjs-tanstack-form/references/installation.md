---
name: installation
description: TanStack Form v1 installation for Next.js 16 with Zod (Standard Schema)
when-to-use: Setting up TanStack Form in a new or existing Next.js project
keywords: install, setup, bun, npm, standard-schema, react-form-nextjs
priority: high
requires: null
related: basic-usage.md, client-form.md
---

# TanStack Form Installation

Verified against `@tanstack/react-form` 1.33.6, `@tanstack/react-form-nextjs` 1.33.6 and Zod 4.6.

## Prerequisites

- **Node.js**: 20.9+ (Next.js 16 minimum, https://nextjs.org/docs/app/getting-started/installation)
- **Next.js**: 16.0.0+
- **React**: 19.0+
- **TypeScript**: 5.4+ with `strict: true` (TanStack Form types, https://tanstack.com/form/latest/docs/typescript; Next.js itself needs 5.1+)

## Installation Steps

### Step 1: Install Core Packages

```bash
bun add @tanstack/react-form @tanstack/react-form-nextjs zod
```

Or with npm:

```bash
npm install @tanstack/react-form @tanstack/react-form-nextjs zod
```

`@tanstack/react-form-nextjs` re-exports everything from `@tanstack/react-form` and adds the Server Actions helpers (`createServerValidate`, `ServerValidateError`, `initialFormState`, `useTransform`).

### Which import where

| File | Import from |
|------|-------------|
| Client-only form (no Server Action) | `@tanstack/react-form` |
| `formOptions` shared with a Server Action, the action file, the client form that merges the action state | `@tanstack/react-form-nextjs` |

Server code must not import the client package: Next.js reports "You're importing a component that needs `useState`". See [client-form.md](client-form.md) and [server-validation.md](server-validation.md).

### Step 2: No Zod Adapter Needed

TanStack Form v1 natively supports Standard Schema libraries (Zod, Valibot, ArkType, Effect/Schema):
pass the schema directly to `validators`. `@tanstack/zod-form-adapter` / `validatorAdapter`
belong to the pre-1.0 API — do not install them.

### Step 3: SOLID Module Structure

Create form module following SOLID principles:

```bash
mkdir -p src/modules/forms/src/{interfaces,services,hooks,components}
```

Structure:

```text
src/
└── modules/
    └── forms/
        ├── components/
        │   └── FormField.tsx
        └── src/
            ├── interfaces/
            │   ├── form-config.interface.ts
            │   └── form-state.interface.ts
            ├── services/
            │   └── form-validator.ts
            └── hooks/
                ├── useFormHandler.ts
                └── useFormValidation.ts
```

### Step 4: Create Form Validator Service

```ts
// modules/forms/src/services/form-validator.ts
import { z } from 'zod'

/**
 * Validates user input schemas with Zod
 */
export const userFormSchema = z.object({
  email: z.email('Invalid email'),
  name: z.string().min(2, 'Name required'),
  age: z.number().min(18, 'Must be 18+'),
})

export type UserFormInput = z.infer<typeof userFormSchema>
```

### Step 5: Create Form Hook

```ts
// modules/forms/src/hooks/useFormHandler.ts
'use client'

import { useForm } from '@tanstack/react-form'
import { userFormSchema, type UserFormInput } from '../services/form-validator'

/**
 * Manages form state with TanStack Form
 *
 * @param onSubmit - Called with the values once the schema accepts them
 */
export function useFormHandler(onSubmit: (data: UserFormInput) => Promise<void> | void) {
  return useForm({
    defaultValues: {
      email: '',
      name: '',
      age: 18,
    } satisfies UserFormInput,
    validators: {
      onChange: userFormSchema, // Standard Schema, no adapter
    },
    onSubmit: async ({ value }) => {
      await onSubmit(value)
    },
  })
}
```

### Step 6: Verify Installation

Create test component `app/form-test/page.tsx`:

```tsx
// app/form-test/page.tsx
'use client'

import { useFormHandler } from '@/modules/forms/src/hooks/useFormHandler'

export default function FormTest() {
  const form = useFormHandler(async (data) => {
    console.log('Form submitted:', data)
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      {/* The schema covers email, name and age: render email and name, age keeps its default 18 */}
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
      <button type="submit">Submit</button>
    </form>
  )
}
```

Run dev server:

```bash
bun dev
```

Visit `http://localhost:3000/form-test` and test the form.

## TypeScript Configuration

Ensure `tsconfig.json` has (the alias points at `src/`, where `modules/` lives in this guide):

```json
{
  "compilerOptions": {
    "lib": ["ES2020", "dom", "dom.iterable"],
    "strictNullChecks": true,
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## Next Steps

- [Basic Usage Guide](basic-usage.md)
- [Client Form Examples](client-form.md)
- [Server-Side Validation](server-validation.md)
