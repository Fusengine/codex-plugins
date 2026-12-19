---
name: server-validation
description: Server validation patterns with TanStack Form and Next.js Server Actions
when-to-use: server-side validation, database checks, form validation on server, Server Actions
keywords: server validation, Server Actions, TanStack Form, database validation, createServerValidate, ServerValidateError
priority: high
requires: client-form.md
related: client-form.md
---

# Server Validation Patterns

Server validation with TanStack Form and Server Actions. Official guide: https://tanstack.com/form/latest/docs/framework/react/guides/ssr (section "Using TanStack Form in a Next.js App Router").

## Server Action with Validation

```ts
// app/actions/user.ts
'use server'

import { ServerValidateError, createServerValidate } from '@tanstack/react-form-nextjs'
import { userFormOpts, userSchema } from '@/lib/forms/user-form'
import { prisma } from '@/lib/prisma'

const serverValidate = createServerValidate({
  ...userFormOpts,
  onServerValidate: async ({ value }) => {
    // Runs only on the server: the client validators are not executed here
    const parsed = userSchema.safeParse(value)
    if (!parsed.success) return 'Invalid sign-up data'

    const existing = await prisma.user.findUnique({ where: { email: value.email } })
    if (existing) {
      return { fields: { email: 'Email already registered' } }
    }

    return undefined
  },
})

/**
 * Creates a user from the sign-up form.
 *
 * @param prev - Previous action state (unused)
 * @param formData - Raw form data posted by the browser
 * @returns The form state to merge on refusal, nothing on success
 */
export async function createUser(prev: unknown, formData: FormData) {
  try {
    // FormData holds strings: say which keys are numbers
    const value = await serverValidate(formData, { numbers: ['age'] })

    await prisma.user.create({
      data: { email: value.email, username: value.username, age: value.age },
    })
  } catch (e) {
    if (e instanceof ServerValidateError) {
      return e.formState
    }
    throw e
  }
}
```

`serverValidate` decodes the `FormData`, runs `onServerValidate`, returns the decoded values, or throws `ServerValidateError` whose `formState` the client merges. Return nothing on success (then `redirect()` or `revalidatePath()` as needed).

---

## Key Server Imports

```ts
import { ServerValidateError, createServerValidate } from '@tanstack/react-form-nextjs'
```

---

## Validation Return Types

`onServerValidate` returns one of the following.

### Field-specific errors

```ts
// fragment: return values of onServerValidate
return {
  fields: {
    email: 'Email already registered',
    username: 'Username taken',
  },
}
```

### Form-level error

```ts
// fragment: return value of onServerValidate
return 'You must be at least 18 to sign up'
```

### No errors

```ts
// fragment: return value of onServerValidate
return undefined
```

## Pitfalls

- `onServerValidate` is the only validator `createServerValidate` runs: repeat the schema check (as above) so the action never trusts the browser.
- Without `{ numbers: [...] }` (also `booleans`, `dates`, `arrays`, `files`) the decoded values are strings.
- `formOptions` and the action file import from `@tanstack/react-form-nextjs`, never from `@tanstack/react-form`.
