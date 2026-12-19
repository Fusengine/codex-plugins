---
description: "shadcn/ui strict business rules - Detection mandatory before any component work (base = base | radix | aria | ui-sdk). Never mix Base UI, Radix, React Aria and UI SDK APIs in same file. Radix uses asChild + data-state, Base UI and UI SDK use render prop + data-open, React Aria uses trigger wrappers + onPress + data-entering. Always consult mcp__shadcn__* + Context7 before adding components. Never manually edit primitives. Keep components.json in sync."
next_step: null
---

# shadcn/ui Business Rules (strict)

## Detection Rules

1. **Always detect** primitive library before any component work (`{runner} shadcn@latest info --json` -> `config.base` first)
2. **Always run** detection on first interaction with a project
3. **Never assume** a base without running detection: new projects default to Base UI since July 2026, Radix stays supported, React Aria is the third base, UI SDK (beta, CLI 4.24.0, December 2026) is the fourth
4. **Cache** detection result for session duration

## Component Rules

1. **Always consult** shadcn MCP before adding any component
2. **Always consult** Context7 for latest documentation
3. **Always use** correct API for detected primitive
4. **Never mix** Base UI, Radix, React Aria and UI SDK APIs in the same component
5. **Never mix** import styles (namespace vs named) in same file
6. **Import `cn`** from the `cn` package in new component code (`import { cn } from "cn"`); `lib/utils.ts` re-exports it

## Import Rules

### Radix Projects

```tsx
// CORRECT (unified package; legacy "@radix-ui/react-dialog" still works)
import { Dialog } from "radix-ui"
// WRONG in Radix project
import { Dialog } from "@base-ui/react/dialog"
```

### Base UI Projects

```tsx
// CORRECT (lowercase subpath; root import "@base-ui/react" also valid)
import { Dialog } from "@base-ui/react/dialog"
// WRONG in Base UI project
import { Dialog } from "radix-ui"
```

Exception: the `radix-*` Combobox imports `@base-ui/react` by design (Radix has no Combobox); leave it.

### React Aria Projects

```tsx
// CORRECT
import { DialogTrigger, Modal, ModalOverlay } from "react-aria-components"
// WRONG in React Aria project
import { Dialog } from "@base-ui/react/dialog"
```

### UI SDK Projects (beta)

```tsx
// CORRECT (one subpath per primitive, as in the ui-sdk-* registry sources)
import * as DialogPrimitive from "@ui-sdk/react/dialog"
// WRONG in UI SDK project
import { Dialog } from "@base-ui/react/dialog"
```

Rules that differ from Base UI are in `skills/shadcn-components/references/ui-sdk-components.md`.

## Composition Rules

### Radix: Use `asChild`

```tsx
<Dialog.Trigger asChild>
  <Button>Open</Button>
</Dialog.Trigger>
```

### Base UI: Use `render`

```tsx
<Dialog.Trigger render={<Button />}>
  Open
</Dialog.Trigger>
```

### UI SDK: Use `render`, without `nativeButton`

```tsx
<DialogTrigger render={<Button />}>Open</DialogTrigger>
```

### React Aria: trigger wrapper

```tsx
<DialogTrigger>
  <Button>Open</Button>
  <Dialog>...</Dialog>
</DialogTrigger>
```

## Data Attribute Rules

- Radix: `data-state="open"`, `data-state="closed"`
- Base UI: `data-[open]`, `data-[closed]`
- UI SDK: `data-open`, `data-closed`; boolean state attributes are empty strings, so style `data-selected` with the bracket form `data-[selected]:`
- React Aria: `data-entering`, `data-exiting`, `data-[placement=...]`, `data-focused`, `data-pressed`
- Shared `data-open:` / `data-closed:` Tailwind variants (from `shadcn/tailwind.css`) match Radix, Base UI and UI SDK: prefer them in Radix/Base UI/UI SDK code
- **Never mix** attribute styles in CSS selectors

## Registry Rules

1. **Always use** CLI to add components (`{runner} shadcn@latest add`)
2. **Always check** registry source via MCP before modifying
3. **Never manually** edit primitive internals
4. **Keep** components.json in sync with actual primitive

## Forbidden

- Using `asChild` in Base UI, React Aria or UI SDK project
- Using `render` prop in Radix or React Aria project
- Mixing `radix-ui`/`@radix-ui`, `@base-ui`, `react-aria-components` and `@ui-sdk` imports in same file
- Moving or deleting the `@layer ui-sdk;` first line of the global CSS in a UI SDK project
- Adding components without MCP consultation
- Skipping primitive detection
- Modifying component primitives without migration plan
