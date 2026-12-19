---
name: resizable
description: Draggable resize handles for creating resizable panel layouts
when-to-use: Use when you need split-pane layouts, adjustable panel widths, or flexible dashboard layouts. Supports horizontal and vertical resizing with collapsible panels.
keywords: resize, split pane, draggable, panel layout, flexible layout
priority: low
requires: null
related: scroll-area.md
---

# Resizable Component

> **Base:** same API on Base UI, Radix and React Aria (verified against r/styles/{base,radix}-nova/resizable.json).
> Built on **react-resizable-panels v4** (4.14.x): `orientation` (not `direction`), sizes as numbers or
> strings (`defaultSize="50%"`), `onLayoutChanged` to persist (fires after the drag ends), `panelRef`.

The Resizable component provides drag-to-resize functionality for creating flexible panel layouts. Built on top of react-resizable-panels library, it enables split-pane interfaces.

## Installation

Install the Resizable component using the shadcn/ui CLI:

```bash
bunx --bun shadcn@latest add resizable
```

## Basic Usage

### Horizontal Resizable Layout

Create a basic three-panel horizontal layout:

```tsx
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/modules/cores/shadcn/components/ui/resizable"

/** Three horizontal panels (25% / 50% / 25%). */
export function HorizontalResizableExample() {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="min-h-[200px] max-w-md rounded-lg border"
    >
      <ResizablePanel defaultSize="25%">
        <div className="flex h-full items-center justify-center p-6">
          One
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="50%">
        <div className="flex h-full items-center justify-center p-6">
          Two
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="25%">
        <div className="flex h-full items-center justify-center p-6">
          Three
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
```

### Vertical Resizable Layout

Stack panels vertically with resize handles:

```tsx
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/modules/cores/shadcn/components/ui/resizable"

/** Vertically stacked resizable panels. */
export function VerticalResizableExample() {
  return (
    <ResizablePanelGroup
      orientation="vertical"
      className="min-h-[200px] max-w-md rounded-lg border"
    >
      <ResizablePanel defaultSize="50%">
        <div className="flex h-full items-center justify-center p-6">
          Header
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="50%">
        <div className="flex h-full items-center justify-center p-6">
          Content
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
```

## Components

### ResizablePanelGroup

Container for resizable panels.

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `orientation` | `"horizontal" \| "vertical"` | - | Layout orientation (v4; was `direction` in v3) |
| `className` | `string` | - | Container CSS classes |
| `defaultLayout` / `onLayoutChanged` | layout map / callback | - | Persist sizes: spread `useDefaultLayout({ id, storage })` → `{ defaultLayout, onLayoutChanged }` (SSR-safe storage and panel `id`s: see Auto-Save below) (v4 replaces `autoSaveId`; `groupId` and the hook's returned `onLayoutChange` are deprecated). `onLayoutChange` still exists but fires on every pointer move |
| `id` | `string` | - | Group id |

### ResizablePanel

Individual panel within the group.

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `defaultSize` | `string \| number` | - | Initial size — use `"25%"` strings (v4 supports px, %, rem units) |
| `minSize` | `string \| number` | - | Minimum size (e.g. `"15%"`) |
| `maxSize` | `string \| number` | - | Maximum size (e.g. `"30%"`) |
| `collapsible` | `boolean` | `false` | Allow collapsing panel |
| `collapsedSize` | `number` | - | Size when collapsed |
| `onResize` | `(size: PanelSize, id, prevSize) => void` | - | Callback on resize; `size` is `{ asPercentage, inPixels }` |

### ResizableHandle

Draggable divider between panels.

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `withHandle` | `boolean` | `false` | Show visual handle indicator |
| `className` | `string` | - | Handle CSS classes |

## Advanced Patterns

### Sidebar Layout with Visible Handle

Create a sidebar with a draggable handle:

```tsx
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/modules/cores/shadcn/components/ui/resizable"

/** Sidebar + main content resizable layout. */
export function SidebarLayoutExample() {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="min-h-screen w-full rounded-lg border"
    >
      <ResizablePanel defaultSize="20%" minSize="15%" maxSize="30%">
        <div className="flex flex-col h-full p-4">
          <h2 className="font-bold mb-4">Sidebar</h2>
          <nav className="space-y-2 flex-1">
            <div className="px-3 py-2 rounded hover:bg-muted">Dashboard</div>
            <div className="px-3 py-2 rounded hover:bg-muted">Settings</div>
            <div className="px-3 py-2 rounded hover:bg-muted">Profile</div>
          </nav>
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="80%">
        <div className="flex items-center justify-center h-full p-6">
          Main Content Area
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
```

### Multi-Panel Dashboard

Create a complex dashboard with multiple resize sections:

```tsx
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/modules/cores/shadcn/components/ui/resizable"

/** Resizable dashboard layout. */
export function DashboardLayoutExample() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="w-full min-h-screen border">
      {/* Left Sidebar */}
      <ResizablePanel defaultSize="20%" minSize="15%">
        <div className="p-4 border-r">
          <h3 className="font-bold mb-4">Navigation</h3>
          <div className="space-y-2">
            <div>Menu Item 1</div>
            <div>Menu Item 2</div>
            <div>Menu Item 3</div>
          </div>
        </div>
      </ResizablePanel>
      <ResizableHandle />

      {/* Main Content Area */}
      <ResizablePanel defaultSize="80%">
        <ResizablePanelGroup orientation="vertical">
          {/* Header Section */}
          <ResizablePanel defaultSize="30%" minSize="20%">
            <div className="p-4 border-b flex items-center justify-center">
              <h2 className="font-bold text-lg">Header</h2>
            </div>
          </ResizablePanel>
          <ResizableHandle />

          {/* Content Section */}
          <ResizablePanel defaultSize="70%">
            <div className="p-4 flex items-center justify-center">
              <div>Main Content Area</div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
```

### Collapsible Sidebar

Create a collapsible sidebar panel:

```tsx
"use client"

import { useState } from "react"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/modules/cores/shadcn/components/ui/resizable"
import { Button } from "@/modules/cores/shadcn/components/ui/button"

/** Resizable layout with a collapsible sidebar. */
export function CollapsibleSidebarExample() {
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <ResizablePanelGroup orientation="horizontal" className="w-full min-h-screen">
      <ResizablePanel
        defaultSize="20%"
        minSize="0%"
        maxSize="30%"
        collapsible
        onResize={(size) => setIsCollapsed(size.asPercentage < 5)}
      >
        {!isCollapsed && (
          <div className="p-4 space-y-4">
            <h3 className="font-bold">Sidebar</h3>
            <nav className="space-y-2">
              <div className="p-2 rounded hover:bg-muted cursor-pointer">Item 1</div>
              <div className="p-2 rounded hover:bg-muted cursor-pointer">Item 2</div>
              <div className="p-2 rounded hover:bg-muted cursor-pointer">Item 3</div>
            </nav>
          </div>
        )}
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="80%">
        <div className="p-6">
          <Button onClick={() => setIsCollapsed(!isCollapsed)}>
            Toggle Sidebar
          </Button>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
```

### Horizontal Split with Min/Max

Define constraints on panel sizes:

```tsx
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/modules/cores/shadcn/components/ui/resizable"

/** Panels constrained by `minSize` / `maxSize`. */
export function ConstrainedResizableExample() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="w-full h-96 border rounded-lg">
      <ResizablePanel defaultSize="30%" minSize="20%" maxSize="50%">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="font-semibold">Left Panel</p>
            <p className="text-sm text-muted-foreground">20% - 50%</p>
          </div>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="70%" minSize="50%" maxSize="80%">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="font-semibold">Right Panel</p>
            <p className="text-sm text-muted-foreground">50% - 80%</p>
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
```

## State Management

### Auto-Save Panel Sizes

Persist panel sizes (cookie storage, so the layout also works with server rendering):

react-resizable-panels v4 has no `autoSave` prop: spread the result of `useDefaultLayout` on the group (`defaultLayout` + `onLayoutChanged`).

```tsx
"use client"

import { useMemo } from "react"
import { useDefaultLayout } from "react-resizable-panels"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/modules/cores/shadcn/components/ui/resizable"

/**
 * Panel layout persisted in a cookie. Panels need unique `id`s to restore a saved layout.
 *
 * `useDefaultLayout` calls `storage.getItem` on the server too, and the default `localStorage` does
 * not exist there. A layout only the client can read differs from the server HTML (hydration
 * warning), so the Server Component reads the cookie and passes the raw value as `savedLayout`:
 * `getItem` then returns the same value on both sides.
 */
export function PersistentResizableExample({ savedLayout }: { savedLayout?: string }) {
  const storage = useMemo(
    () => ({
      getItem: () => savedLayout ?? null,
      setItem: (_key: string, value: string) => {
        document.cookie = `dashboard-layout=${encodeURIComponent(value)}; path=/; max-age=31536000`
      },
    }),
    [savedLayout],
  )
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "dashboard-layout",
    storage,
  })

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="w-full min-h-screen"
      id="dashboard-layout"
      defaultLayout={defaultLayout}
      onLayoutChanged={onLayoutChanged}
    >
      <ResizablePanel id="sidebar" defaultSize="20%">
        <div className="p-4">Sidebar (auto-saved)</div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel id="content" defaultSize="80%">
        <div className="p-4">Main Content (size persisted)</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
```

The Server Component reads the cookie (Next.js already decodes the value) and passes the layout down:

```tsx
// app/dashboard/page.tsx (Server Component)
import { cookies } from "next/headers"
import { PersistentResizableExample } from "@/modules/dashboard/components/persistent-resizable"

/** Dashboard page restoring the saved panel layout on the server. */
export default async function DashboardPage() {
  const savedLayout = (await cookies()).get("dashboard-layout")?.value

  return <PersistentResizableExample savedLayout={savedLayout} />
}
```

## Best Practices

1. **Set min/max sizes** - Prevent panels from becoming too small
2. **Use IDs for persistence** - Enable auto-save with unique IDs
3. **Responsive defaults** - Use sensible defaultSize values
4. **Nested groups** - Combine horizontal and vertical for complex layouts
5. **Visual handles** - Use `withHandle` for better UX
6. **Keyboard support** - ResizableHandle supports keyboard navigation

## Accessibility

- Keyboard navigation via arrow keys
- Focus management for resize handles
- Semantic ARIA labels supported
- Respects `prefers-reduced-motion`
