---
name: hook-template
applies-to: "**/app/**/*.tsx, **/app/**/*.ts, **/pages/**/*.tsx, **/pages/**/*.ts"
description: React hook template with state management and async operations
---

# React Hook

```typescript
// modules/auth/src/hooks/useAuth.ts
'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { AuthService } from '../services/auth.service'
import { useAuthStore } from '../stores/auth.store'
import type { LoginCredentials } from '../interfaces/user.interface'

/**
 * Authentication hook
 *
 * @returns Auth state and methods
 */
export function useAuth() {
  const router = useRouter()
  const { user, setUser, clearUser } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Login with credentials
   */
  const login = useCallback(async (credentials: LoginCredentials) => {
    setLoading(true)
    setError(null)

    try {
      const result = await AuthService.login(credentials)
      setUser(result.user)
      router.push('/dashboard')
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
      return false
    } finally {
      setLoading(false)
    }
  }, [router, setUser])

  /**
   * Logout current user
   */
  const logout = useCallback(() => {
    clearUser()
    router.push('/login')
  }, [clearUser, router])

  return {
    user,
    isAuthenticated: !!user,
    loading,
    error,
    login,
    logout
  }
}
```

## Data Fetching Hook (TanStack Query)

A query hook goes in `queries/`, never `useEffect` + `useState`.

```typescript
// modules/users/src/queries/useUsers.ts
'use client'

import { useQuery } from '@tanstack/react-query'
import type { User } from '../interfaces/user.interface'

/**
 * Users of a team.
 *
 * @param teamId - Team ID filter
 */
export function useUsers(teamId: string) {
  return useQuery({
    queryKey: ['users', { teamId }],
    queryFn: async ({ signal }): Promise<User[]> => {
      const response = await fetch(`/api/users?teamId=${encodeURIComponent(teamId)}`, { signal })
      if (!response.ok) throw new Error(`Users request failed: ${response.status}`)
      return response.json()
    }
  })
}
```
