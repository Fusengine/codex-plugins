---
name: store-template
applies-to: "**/app/**/*.tsx, **/app/**/*.ts, **/pages/**/*.tsx, **/pages/**/*.ts"
description: Zustand store template with persistence and typed actions
when-to-use: global state, client state, persisted state
keywords: zustand, store, state, persistence, create
priority: medium
related: hook.md, client-component.md
---

# Zustand Store

The state type lives in `interfaces/`, the store in `stores/`.

```typescript
// modules/auth/src/interfaces/auth-state.interface.ts
import type { User } from './user.interface'

/**
 * Auth store state
 */
export interface AuthState {
  user: User | null
  token: string | null
  setUser: (user: User) => void
  setToken: (token: string) => void
  clearUser: () => void
}
```

```typescript
// modules/auth/src/stores/auth.store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthState } from '../interfaces/auth-state.interface'

/**
 * Authentication store with persistence
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      clearUser: () => set({ user: null, token: null })
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token })
    }
  )
)
```

## Simple Store (No Persistence)

```typescript
// modules/cores/interfaces/modal-state.interface.ts
import type { ReactNode } from 'react'

/**
 * Modal store state
 */
export interface ModalState {
  isOpen: boolean
  content: ReactNode
  open: (content: ReactNode) => void
  close: () => void
}
```

```typescript
// modules/cores/stores/modal.store.ts
import { create } from 'zustand'
import type { ModalState } from '../interfaces/modal-state.interface'

/**
 * Modal state store
 */
export const useModalStore = create<ModalState>((set) => ({
  isOpen: false,
  content: null,
  open: (content) => set({ isOpen: true, content }),
  close: () => set({ isOpen: false, content: null })
}))
```

## Store with Computed Values

```typescript
// modules/cart/src/interfaces/cart-state.interface.ts
import type { CartItem } from './cart.interface'

/**
 * Cart store state
 */
export interface CartState {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
  clearCart: () => void
  getTotal: () => number
  getCount: () => number
}
```

```typescript
// modules/cart/src/stores/cart.store.ts
import { create } from 'zustand'
import type { CartState } from '../interfaces/cart-state.interface'

/**
 * Cart store with computed totals
 */
export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (item) =>
    set((state) => ({
      items: [...state.items, item]
    })),

  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((i) => i.id !== id)
    })),

  clearCart: () => set({ items: [] }),

  getTotal: () =>
    get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),

  getCount: () =>
    get().items.reduce((sum, item) => sum + item.quantity, 0)
}))
```
