---
name: solid-csharp
description: "Use when writing or refactoring C#/.NET code, structuring Modules/[Feature]/ layers, or defining Contracts/ interfaces (SOLID, files within FUSE_SOLID_MAX_LINES)."
---

<objective>
SOLID C# enforces a modular architecture for C# 14/.NET 10 projects: every feature lives under `Modules/[Feature]/` (Controllers, Services, Repositories, Contracts, Models) with shared code centralized in `Core/`, contracts are mandatory and live only in `Contracts/` directories, and interfaces stay small (1-3 members). File size is governed by the hook ceiling `FUSE_SOLID_MAX_LINES`; controllers stay thin.

Before writing any new code it requires a DRY check -- grep the codebase and `Core/Services`/`Core/Contracts` for existing logic to reuse before creating something new. See `principles.md` for the 5 SOLID principles and `patterns.md` for directory layout, testing, and record usage.
</objective>

# SOLID C# - Modular Architecture

## Agent Workflow (mandatory)

Before any implementation, spawn 3 agents in parallel, one `spawn_agent` call each:

1. **explore-codebase** - Analyze existing architecture
2. **research-expert** - Verify .NET docs via Context7
3. **sniper** - Post-implementation validation

---

## DRY - Reuse Before Creating (mandatory)

**Before writing any new code:**
1. **Grep the codebase** for similar interfaces, services, or logic
2. Check shared locations: `Core/Services/`, `Core/Contracts/`
3. If similar code exists -> extend/reuse instead of duplicate
4. If code will be used by 2+ features -> create it in `Core/`

---

## Architecture

```text
src/
├── Core/                  # Shared by several modules: Services/, Contracts/, Models/
└── Modules/[Feature]/
    ├── Controllers/       # HTTP, thin
    ├── Services/          # Business logic
    ├── Repositories/      # Data access
    ├── Contracts/         # Interfaces only
    └── Models/            # Entities, DTOs
```

A new project follows this tree; an existing one keeps its own layout (rule `04-solid-dry-rules`).

---

## Critical Rules (mandatory)

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Controllers | Thin, delegate to services |
| Interfaces | `Contracts/` directory only |
| XML docs | Every public member documented |
| DI | Use `Microsoft.Extensions.DependencyInjection` |
| Small interfaces | 1-3 members max |
| Records | Prefer `record` for DTOs and value objects |

---

## Reference Guide

| Topic | Reference | When to consult |
|-------|-----------|-----------------|
| **SOLID Principles** | [principles.md](references/principles.md) | Quick reference for all 5 principles |
| **Patterns & Structure** | [patterns.md](references/patterns.md) | Directory layout, testing, records |

---

## Forbidden

| Anti-Pattern | Fix |
|--------------|-----|
| Files over `FUSE_SOLID_MAX_LINES` | Split by responsibility |
| Interfaces in impl files | Move to `Contracts/` directory |
| Fat interfaces (4+ members) | Split into focused interfaces |
| Flat structure in a new project | Use `Modules/[Feature]/` |
| `new` for dependencies | Use constructor injection + DI |
| Service Locator pattern | Use constructor injection |
