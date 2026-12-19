---
name: solidstart
description: Prisma 7 integration with SolidStart framework
when-to-use: Building SolidStart applications with server functions
keywords: SolidStart, solid.js, server functions, streaming, RSC
priority: high
requires: client.md
related: sveltekit.md, remix.md, nuxt.md
---

# SolidStart Integration

Prisma 7 with SolidStart (`@solidjs/start`) for full-stack Solid.js applications.

The old `solid-start` package (`server$`, `createServerAction$`, `solid-start/server`) is the pre-1.0 SolidStart and no longer exists: server code now uses `"use server"` functions wrapped in `query` / `action` from `@solidjs/router`.

```bash
bun add @solidjs/start @solidjs/router@1 solid-js@1
```

Use `@solidjs/start` (2.x) together with `@solidjs/router@1` and `solid-js@1` (the `query` / `createAsync` / `action` / `useSubmission` API below is Solid Router 1; `@solidjs/start` 2.2.5 peers on `solid-js` ^1.9.15 and a router below 2.0, so do not install the `latest` tag of `solid-js` or of the router, both 2.x). The `docs.solidjs.com` site now documents Solid 2.0 and its own router API, which differs from this page.

Sources: https://github.com/solidjs/solid-start and https://github.com/solidjs/solid-router (package READMEs and the SolidStart data fetching / data mutation guides, read through Context7 on 2026-12-12; symbols checked against `@solidjs/start` 2.2.5 and `@solidjs/router` 1.0.3).

## Setup

```typescript
// src/server/interfaces/prisma.ts
// generator output = "../src/generated/prisma" in prisma/schema.prisma (v7: output required)
import type { PrismaClient } from '../../generated/prisma/client'

/**
 * Global Prisma singleton type definition
 * @see /src/server/db.ts
 */
export interface PrismaGlobal {
  prisma: PrismaClient | undefined
}

// src/server/db.ts
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'  // v7: generated path
import type { PrismaGlobal } from './interfaces/prisma'

/**
 * Singleton Prisma client instance
 * Prevents multiple connections in development
 */
const globalForPrisma = globalThis as unknown as PrismaGlobal

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
```

---

## Server Functions

Put `"use server"` inside the function that touches Prisma, and wrap it in `query` so the route can preload it and `createAsync` can read it.

```tsx
// src/routes/users.tsx
import { For, Show } from 'solid-js'
import { createAsync, query, type RouteDefinition } from '@solidjs/router'
import { prisma } from '~/server/db'

const fetchUsers = query(async () => {
  'use server'
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
    },
    orderBy: { createdAt: 'desc' },
  })
}, 'users')

export const route = {
  preload: () => fetchUsers(),
} satisfies RouteDefinition

export default function UsersPage() {
  const users = createAsync(() => fetchUsers())

  return (
    <div>
      <Show when={users()} fallback={<div>Loading...</div>}>
        {(userList) => (
          <ul>
            <For each={userList()}>{(user) => <li>{user.name}</li>}</For>
          </ul>
        )}
      </Show>
    </div>
  )
}
```

---

## Form Mutations

```tsx
// src/routes/interfaces/user.ts
/**
 * User creation form data
 * @see /src/routes/users/create.tsx
 */
export interface CreateUserFormData {
  name: string
  email: string
}
```

```tsx
// src/routes/users/create.tsx
import { action, useSubmission } from '@solidjs/router'
import { prisma } from '~/server/db'

/**
 * Action that creates a user from the submitted form.
 * Validates form data and persists to database.
 * @param {FormData} data - Form data from submission
 * @returns {Promise<User>} - Created user object
 */
const createUser = action(async (data: FormData) => {
  'use server'
  const name = data.get('name')
  const email = data.get('email')

  if (typeof name !== 'string' || typeof email !== 'string' || !name || !email) {
    throw new Error('Missing fields')
  }

  // After an action, the router revalidates the queries of the current route
  return prisma.user.create({ data: { name, email } })
}, 'createUser')

/**
 * Form component for user creation
 * Handles submission state and form rendering
 */
export default function CreateUserPage() {
  const submission = useSubmission(createUser)

  return (
    <form action={createUser} method="post">
      <input name="name" placeholder="Name" />
      <input name="email" type="email" placeholder="Email" />
      <button type="submit" disabled={submission.pending}>
        Create
      </button>
    </form>
  )
}
```

---

## Dynamic Routes

```tsx
// src/routes/users/[id].tsx
import { Show } from 'solid-js'
import { createAsync, query, type RouteSectionProps } from '@solidjs/router'
import { HttpStatusCode } from '@solidjs/start'
import { prisma } from '~/server/db'

const getUserById = query(async (id: string) => {
  'use server'
  return prisma.user.findUnique({
    where: { id },
    include: { posts: true },
  })
}, 'user')

export default function UserPage(props: RouteSectionProps) {
  const user = createAsync(() => getUserById(props.params.id!))

  return (
    <Show when={user()} fallback={<HttpStatusCode code={404} />}>
      {(userData) => (
        <div>
          <h1>{userData().name}</h1>
          <p>{userData().email}</p>
        </div>
      )}
    </Show>
  )
}
```

---

## Batch Data Loading

```tsx
// src/server/queries.ts
import { query } from '@solidjs/router'
import { prisma } from '~/server/db'

export const getUsersWithPosts = query(async () => {
  'use server'
  return prisma.user.findMany({
    include: {
      posts: {
        select: { id: true, title: true },
        take: 5,
      },
    },
  })
}, 'usersWithPosts')

export const getPostComments = query(async (postId: string) => {
  'use server'
  return prisma.comment.findMany({
    where: { postId },
    include: { author: { select: { name: true } } },
  })
}, 'postComments')
```

```tsx
// src/routes/posts/[postId].tsx
import { For } from 'solid-js'
import { createAsync, type RouteSectionProps } from '@solidjs/router'
import { getPostComments } from '~/server/queries'

export default function PostPage(props: RouteSectionProps) {
  const comments = createAsync(() => getPostComments(props.params.postId!))

  return (
    <For each={comments()}>
      {(comment) => <p>{comment.text}</p>}
    </For>
  )
}
```

---

## API Routes

```typescript
// src/routes/api/users.ts
import type { APIEvent } from '@solidjs/start/server'
import { prisma } from '~/server/db'

export async function GET() {
  const users = await prisma.user.findMany()
  return Response.json(users)
}

export async function POST({ request }: APIEvent) {
  const data = await request.json()

  const user = await prisma.user.create({
    data,
  })

  return Response.json(user, { status: 201 })
}
```

---

## Best Practices

1. **`"use server"` inside the function** - Not at the top of a file that also runs on the client
2. **`query` + `createAsync`** - Read data reactively, preload it in the route's `preload`
3. **`action` + `useSubmission`** - Handle form submissions and pending state
4. **Batch queries** - Fetch all needed data at once
5. **Fallbacks** - Wrap in `Show` / `ErrorBoundary`, return `HttpStatusCode` 404 when a row is missing
