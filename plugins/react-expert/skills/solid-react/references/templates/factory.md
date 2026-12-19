---
name: factory-template
applies-to: "**/*.tsx, **/*.jsx"
description: Factory pattern templates for dependency injection
---

# Factory Pattern

## Service Factory

```typescript
// modules/users/src/factories/user-service.factory.ts
import { createHttpClient } from '@/modules/cores/factories/http.factory'
import { createUserService } from '../services/user.service'

/**
 * User service (`service.md`) bound to the real HTTP client. Tests pass their own client.
 *
 * @param baseUrl - API root
 */
export function buildUserService(baseUrl = '/api') {
  return createUserService(createHttpClient({ baseUrl }))
}

export type UserService = ReturnType<typeof buildUserService>
```

---

## Storage Factory

```typescript
// modules/cores/factories/storage.factory.ts

interface Storage {
  get<T>(key: string): T | null
  set<T>(key: string, value: T): void
  remove(key: string): void
}

type StorageType = 'local' | 'session' | 'memory'

/**
 * Create storage implementation.
 *
 * @param type - Storage type
 */
export function createStorage(type: StorageType): Storage {
  switch (type) {
    case 'local':
      return {
        get: (key) => JSON.parse(localStorage.getItem(key) ?? 'null'),
        set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
        remove: (key) => localStorage.removeItem(key)
      }
    case 'session':
      return {
        get: (key) => JSON.parse(sessionStorage.getItem(key) ?? 'null'),
        set: (key, value) => sessionStorage.setItem(key, JSON.stringify(value)),
        remove: (key) => sessionStorage.removeItem(key)
      }
    case 'memory': {
      const store = new Map<string, unknown>()
      return {
        get: <T>(key: string) => (store.get(key) as T | undefined) ?? null,
        set: (key, value) => store.set(key, value),
        remove: (key) => store.delete(key)
      }
    }
  }
}
```

---

## HTTP Client Factory

```typescript
// modules/cores/factories/http.factory.ts
import type { HttpClient } from '../interfaces/http.interface'

interface HttpClientOptions {
  baseUrl: string
  headers?: Record<string, string>
}

/**
 * Create HTTP client with base configuration.
 *
 * @param options - Client options
 */
export function createHttpClient(options: HttpClientOptions): HttpClient {
  const { baseUrl, headers = {} } = options

  async function request<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${baseUrl}${url}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...headers, ...init?.headers }
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  }

  return {
    get: <T>(url: string) => request<T>(url),
    post: <T>(url: string, data: unknown) =>
      request<T>(url, { method: 'POST', body: JSON.stringify(data) }),
    patch: <T>(url: string, data: unknown) =>
      request<T>(url, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (url: string) => request<void>(url, { method: 'DELETE' })
  }
}
```

---

## Rules

- Keep each factory within `FUSE_SOLID_MAX_LINES` and focused on one construction responsibility
- Location: `modules/[feature]/src/factories/`; `modules/cores/factories/` only when it imports nothing from a feature module
- Export factory function and return type
- JSDoc for all exports
- Use for dependency injection
