---
name: forms
description: Form handling with Server Actions, validation, optimistic updates
when-to-use: building forms, handling submissions, validation, optimistic UI
keywords: Server Actions, useActionState, useFormStatus, useOptimistic
priority: high
requires: server-components.md, directives.md
related: data-fetching.md
---

# Forms & Server Actions

## When to Use

- Form submissions with validation
- Server-side mutations
- Optimistic UI updates
- Pending states

## Why Server Actions

| Feature | Benefit |
|---------|---------|
| No API route | Direct function call |
| Type-safe | End-to-end types |
| Progressive | Works without JS |
| Revalidation | Automatic cache update |

## Server Action
```typescript
// modules/auth/users/src/interfaces/user-form.interface.ts
export interface UserFormState {
  message?: string
  errors?: { name?: string[]; email?: string[] }
}
```

```typescript
// modules/auth/users/src/actions/user.actions.ts
'use server'
import { z } from 'zod'
import { prisma } from '@/modules/cores/db/prisma'
import { revalidatePath } from 'next/cache'
import type { UserFormState } from '../interfaces/user-form.interface'

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
})

export async function createUser(prevState: UserFormState, formData: FormData): Promise<UserFormState> {
  const validation = schema.safeParse(Object.fromEntries(formData))

  if (!validation.success) {
    return { errors: validation.error.flatten().fieldErrors }
  }

  await prisma.user.create({ data: validation.data })
  revalidatePath('/users')
  return { message: 'User created!' }
}
```

## useActionState
```typescript
// modules/auth/users/components/UserForm.tsx
'use client'
import { useActionState } from 'react'
import type { UserFormState } from '../src/interfaces/user-form.interface'
import { createUser } from '../src/actions/user.actions'
import { SubmitButton } from '@/modules/cores/components/SubmitButton'

export function UserForm() {
  const [state, formAction] = useActionState<UserFormState, FormData>(createUser, {})

  return (
    <form action={formAction}>
      <input name="name" required />
      {state?.errors?.name && <p className="error">{state.errors.name}</p>}

      <input name="email" type="email" required />
      {state?.errors?.email && <p className="error">{state.errors.email}</p>}

      <SubmitButton />
      {state?.message && <p>{state.message}</p>}
    </form>
  )
}
```

## useFormStatus
```typescript
// modules/cores/components/SubmitButton.tsx
'use client'
import { useFormStatus } from 'react-dom'

export function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button disabled={pending} type="submit">
      {pending ? 'Submitting...' : 'Submit'}
    </button>
  )
}
```

## useOptimistic
```typescript
'use client'
import { useOptimistic } from 'react'

type Todo = { id: number; title: string; pending?: boolean }

export function TodoList({ todos, addTodo }: { todos: Todo[]; addTodo: (formData: FormData) => Promise<void> }) {
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (state, newTodo: Todo) => [...state, { ...newTodo, pending: true }]
  )

  async function handleSubmit(formData: FormData) {
    const title = formData.get('title') as string
    addOptimisticTodo({ title, id: Date.now() }) // a form action runs in a transition
    await addTodo(formData)
  }

  return (
    <>
      <ul>
        {optimisticTodos.map((t) => (
          <li key={t.id} style={{ opacity: t.pending ? 0.5 : 1 }}>{t.title}</li>
        ))}
      </ul>
      <form action={handleSubmit}>
        <input name="title" />
        <button type="submit">Add</button>
      </form>
    </>
  )
}
```
