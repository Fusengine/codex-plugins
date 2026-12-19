---
name: ui-sdk-components
description: How a UI SDK (beta) shadcn/ui project differs from Base UI - detection, CLI, composition, per-component rules and limits
when-to-use: Project has `@ui-sdk/react`, a `ui-sdk-*` style or `config.base` = `ui-sdk`
keywords: ui-sdk, @ui-sdk/react, render, beta, @layer ui-sdk
priority: medium
related: baseui-components.md
---

# UI SDK components (beta)

UI SDK is the fourth shadcn/ui base, added in CLI 4.24.0 (2026-12-03) for `init`, `add` and presets. It is a beta: `@ui-sdk/react` and `@ui-sdk/core` ship as `0.1.0-beta.x` (0.1.0-beta.23 in the PR, ^0.1.0-beta.25 written by `init` on 2026-12-12), so expect API changes.

Sources (read 2026-12-12):
- Release: https://github.com/shadcn-ui/ui/releases/tag/shadcn%404.24.0
- Pull request: https://github.com/shadcn-ui/ui/pull/12942
- Official agent rules: https://raw.githubusercontent.com/shadcn-ui/ui/main/skills/shadcn/rules/ui-sdk.md
- Library: https://ui-sdk.dev/

## Detection and CLI (checked with `npx shadcn@4.24.1`)

| Item | Value |
|------|-------|
| `info --json` | `config.style` = `ui-sdk-nova`, `config.base` = `ui-sdk` |
| Package | `@ui-sdk/react` + `@ui-sdk/core` in `package.json` |
| Styles | `ui-sdk-{nova,vega,maia,lyra,mira,luma,sera,rhea}` (all eight serve `button.json`) |
| Init | `{runner} shadcn@latest init -b ui-sdk` (`-b, --base`: base, radix, aria, ui-sdk) |
| Docs | `{runner} shadcn@latest docs button -b ui-sdk` links to `ui-sdk.dev/docs/react/components/<name>` (shadcn-only components such as `card` link to the Base UI page, e.g. `docs card -b ui-sdk` -> `ui.shadcn.com/docs/components/base/card`); there are no UI SDK pages on ui.shadcn.com (`/docs/components/ui-sdk/button` is a 404) |
| Global CSS | `init` writes `@layer ui-sdk;` as the first line of the CSS file, above `@import "tailwindcss";` |
| Installed docs | `node_modules/@ui-sdk/react/docs/llms.txt` (index) and `docs/components/<name>.md` |

`@layer ui-sdk;` gives UI SDK's few runtime styles (such as hiding closed parts) the lowest priority, so utility classes win. Keep it first when rewriting the CSS file; a font `@import` goes below it.

## Differences from Base UI

UI SDK follows the Base UI rules except where this file says otherwise.

| Topic | UI SDK |
|-------|--------|
| Composition | `render` prop like Base UI, but there is no `nativeButton` prop: a rendered `<a>` stays a link |
| Providers | No `TooltipProvider`, no `DirectionProvider` (neither is exported); direction comes from `dir` on `<html>` |
| Portals | Popups render in place (top layer through `popover` or `<dialog>`): no `DialogPortal`, `DropdownMenuPortal`... Do not add `z-50` to fix stacking; an ancestor `overflow-hidden` does not clip a popup |
| Select | `placeholder` on `Select`; no `{ value: null }` item; `items` is optional; no `SelectScrollUpButton` / `SelectScrollDownButton` |
| Slider | Pass an array even for one thumb (`defaultValue={[50]}`); a plain number renders two stacked thumbs (known follow-up in PR 12942) |
| Accordion, ToggleGroup | As Base UI (no `type`, `multiple`, array `defaultValue`), string values only; extra props `collapsible={false}` and `deselectable={false}` |
| Checkbox | No `indeterminate` prop: pass `checked="indeterminate"` |
| Calendar | UI SDK calendar, not react-day-picker: `mode`, `value` and `onValueChange` take ISO date strings; `todayDate()` from `@ui-sdk/react/date` |
| Combobox | `ComboboxChip` needs its `value` |
| Toast | Render `Toaster` once at the root and call `toast()`, `toast.success()`, `toast.error()` from `@/components/ui/toast`; neither `toast.add()` nor `sonner` (`add sonner` fails: the item does not exist for UI SDK) |
| Popup side | `side` takes `top`, `bottom`, `left`, `right`, `start`, `end` (there is no `inline-start` / `inline-end`); `data-side` on the open popup is physical (`left` / `right`) |
| Wrapper selectors | Because popups render in place, a wrapper selector such as `*:w-full` also hits the open popup: exclude it with `*:not-[:where([popover])]:w-full` (as the registry `field.tsx` does) or put the class on the children |
| Data attributes | Boolean state attributes are empty strings (`data-selected=""`): use `data-[selected]:`; `data-open:`, `data-closed:`, `data-checked:`, `data-unchecked:` still match |
| Missing parts | `ToastProvider`, `ToastViewport`, `useToastManager` (use `Toaster` or `ToastRegion` + `toast()`), `useCarousel` (use `createCarouselController`), `CalendarDayButton` (use `CalendarDay`) |

## Availability (probed 2026-12-12 on `r/styles/ui-sdk-nova/<name>.json`)

| Served (200) | Not served (404) |
|--------------|------------------|
| `button`, `dialog`, `field`, `menubar`, `navigation-menu`, `toast`, `trace`, `code-block`, `questionnaire`, `message-scroller`, `bubble` | `sonner`, blocks `login-01`, `sidebar-07`, `dashboard-01` (served for `base-nova` and `aria-nova`) |

`add login-01` in a UI SDK project fails with "The item at .../ui-sdk-nova/login-01.json was not found". Build such layouts from individual components until blocks ship for the base.

## Rules for agents

- Read the installed UI SDK page before using a prop that the shadcn wrapper does not show.
- Never import `@base-ui/react` or `radix-ui` parts in a UI SDK component, and never read `node_modules/@ui-sdk/*/dist`.
- Shadcn-only components (`card`, `badge`...) share the Base UI usage; `docs` links them to the Base UI page.
