---
name: solid-react
description: Use when applying SOLID principles to React architecture — file-size limits, hook separation, src/interfaces/, JSDoc.
---

<objective>
Enforces SOLID and DRY architecture on React 19 projects: source files within `FUSE_SOLID_MAX_LINES` and split by responsibility when cohesion drops, types isolated in `modules/[feature]/src/interfaces/` (never in component files), mandatory JSDoc on exports, no class components, and mandatory grepping for existing logic/utilities before writing new code (with `jscpd` duplication checks).

Provides a dedicated reference guide per SOLID letter (SRP file-splitting, OCP composition/render-props, LSP contract compliance, ISP role-based props/context, DIP constructor injection via Context) plus 10 ready-to-copy templates covering components, hooks, services, stores, validators, factories, and tests. This is a cross-cutting code-quality skill, not a feature skill — for the React APIs themselves see react-19, react-state, react-forms, and react-tanstack-router.
</objective>

# SOLID React - Component Architecture

## Codebase Analysis (mandatory)

**Before any implementation:**
1. Explore project structure to understand architecture
2. Read existing related files to follow established patterns
3. Identify naming conventions, coding style, and patterns used
4. Understand data flow and dependencies

## DRY - Reuse or Create Shared (mandatory)

**Before writing any new code:**
1. **Grep the codebase** for similar function names, patterns, or logic
2. Check shared locations: `modules/cores/lib/`, `modules/cores/components/`, `modules/cores/hooks/`
3. If similar code exists → extend/reuse instead of duplicate
4. If code will be used by 2+ features → create it in `modules/cores/` directly
5. Extract repeated logic (3+ occurrences) into shared helpers
6. Run `npx jscpd ./src --threshold 3` after creating new files

---

## Agent Workflow (mandatory)

Before any implementation, spawn 2 agents in parallel, one `spawn_agent` call each, plus one MCP tool call:

1. **explore-codebase** - Analyze project structure and existing patterns
2. **research-expert** - Verify latest docs for all stack technologies
3. **mcp__context7__query-docs** - Check integration compatibility

After implementation, run **sniper** for validation.

---

## Core Rules (mandatory)

### 1. Source-file size ceiling

- Source files must not exceed `FUSE_SOLID_MAX_LINES` - the hook's ceiling is the only authority
- Split by responsibility when cohesion drops (components via composition, hooks, services)

### 2. Modular Architecture

```text
modules/
├── cores/                 # Shared by several modules: components/, hooks/, queries/, stores/, interfaces/, lib/
└── [feature]/
    ├── components/        # UI only
    └── src/
        ├── interfaces/    # Types only
        ├── services/      # Business logic, API calls
        ├── queries/       # TanStack Query: queryOptions, useQuery and useMutation hooks
        ├── hooks/         # Other custom hooks
        ├── stores/        # Zustand
        ├── adapters/      # Wrap external SDKs and APIs
        ├── factories/     # Choose and build implementations
        ├── validators/    # Zod schemas
        └── i18n/          # Visible text: one <lang>.json per language, same keys (react-i18n skill)
```

A new project follows this tree; an existing one keeps its own layout (rule `04-solid-dry-rules`).
Import rules and the cores folder in detail: `references/architecture-patterns.md`.

### 3. JSDoc Mandatory

```typescript
/**
 * Fetch user by ID from API.
 *
 * @param id - User unique identifier
 * @returns User object or null if not found
 */
export async function getUserById(id: string): Promise<User | null>
```

### 4. Interfaces Separated

One file per subject (`user.interface.ts`, `api.interface.ts`), in `interfaces/` of the module that uses it, or of `cores/` when several do.

**Never put interfaces in component files.**

---

## SOLID Principles (Detailed Guides)

Each SOLID principle has a dedicated reference guide:

1. **`references/single-responsibility.md`** - One function = one reason to change
   - Responsibility-based splitting within `FUSE_SOLID_MAX_LINES`
   - Component composition patterns
   - Split strategy

2. **`references/open-closed.md`** - Extend via composition, not modification
   - Plugin architecture patterns
   - Render props and slots
   - Strategy patterns

3. **`references/liskov-substitution.md`** - Contract compliance & behavioral subtyping
   - Interface contracts
   - Swappable implementations
   - Testing compliance

4. **`references/interface-segregation.md`** - Many focused interfaces beat one fat interface
   - Role-based interfaces
   - Props segregation
   - Context splitting

5. **`references/dependency-inversion.md`** - Depend on abstractions, not implementations
   - Constructor injection patterns
   - Factory patterns
   - Context for DI

See `references/solid-principles.md` for overview and quick reference.

---

## Code Templates

Ready-to-copy code in `references/templates/`:

| Template | Usage |
|----------|-------|
| `component.md` | React functional component |
| `hook.md` | Custom hook with TanStack Query |
| `service.md` | Service with dependency injection |
| `store.md` | Zustand store with persistence (max 40 lines, owner rule) |
| `interface.md` | TypeScript interfaces |
| `validator.md` | Zod validation schemas |
| `factory.md` | Factory pattern |
| `adapter.md` | Adapter pattern |
| `error.md` | Custom error classes |
| `test.md` | Vitest + Testing Library |

Every template stays within `FUSE_SOLID_MAX_LINES`.

---

## Response Guidelines

1. **Research first** - Mandatory: search fuse-browser fast-path → Context7 → Exa before any code
2. **Show complete code** - Working examples, not snippets
3. **Explain decisions** - Why this pattern over alternatives
4. **Include tests** - Always suggest test cases
5. **Handle errors** - Never ignore, use error boundaries
6. **Type everything** - Full TypeScript, no `any`
7. **Document code** - JSDoc for complex functions

---

## Forbidden

- Coding without researching docs first (research every time)
- Using outdated APIs without checking current year docs
- Source files exceeding `FUSE_SOLID_MAX_LINES`
- Interfaces in component files
- Business logic in components
- Class components
- Missing JSDoc on exports
- `any` type
- Barrel exports (index.ts re-exports)
- `useEffect` for data fetching (use TanStack Query or Router loaders)
- Module importing another module (except cores)
- Duplicating existing utility/helper without Grep search first
- Copy-pasting logic blocks instead of extracting shared function
