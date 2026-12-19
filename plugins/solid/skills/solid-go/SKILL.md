---
name: solid-go
description: "Use when writing or refactoring Go code, structuring internal/modules/[feature]/ layers, or defining interfaces (SOLID, files within FUSE_SOLID_MAX_LINES)."
---

<objective>
SOLID Go enforces a modular architecture for Go 1.27+: every feature lives under `internal/modules/[feature]/` (handlers, services, repositories, interfaces, models) with shared code in `internal/core/`, interfaces live only in `interfaces/` directories and stay small (1-3 methods, the Go idiom), functions accept interfaces but return structs, and every exported function carries a godoc comment.

Before writing any new code it requires a DRY check against `internal/core/services` and `internal/core/interfaces`. See `solid-principles.md` for the overview, the per-principle references for SRP/OCP/LSP/ISP/DIP detail, `architecture-patterns.md` for hexagonal/modular layout, and the templates for module/service/interface/handler/error/test scaffolding.
</objective>

# SOLID Go - Modular Architecture

## Agent Workflow (mandatory)

Before any implementation, spawn 3 agents in parallel, one `spawn_agent` call each:

1. **explore-codebase** - Analyze existing architecture
2. **research-expert** - Verify Go docs via Context7
3. **sniper** - Post-implementation validation

---

## DRY - Reuse Before Creating (mandatory)

**Before writing any new code:**
1. **Grep the codebase** for similar interfaces, services, or logic
2. Check shared locations: `internal/core/services/`, `internal/core/interfaces/`
3. If similar code exists -> extend/reuse instead of duplicate
4. If code will be used by 2+ features -> create it in `internal/core/`

---

## Architecture

```text
internal/
├── core/                  # Shared by several modules: services/, interfaces/, models/
└── modules/[feature]/
    ├── handlers/          # HTTP, thin
    ├── services/          # Business logic
    ├── repositories/      # Data access
    ├── interfaces/        # Interfaces only (the ports of a hexagonal design)
    └── models/            # Domain models
```

A new project follows this tree; an existing one keeps its own layout (rule `04-solid-dry-rules`). A small service with a single domain may stay sorted by kind (`go-architecture`, project layout), with its interfaces in `internal/interfaces/`.

---

## Critical Rules (mandatory)

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Handlers | Thin, delegate to services |
| Interfaces | `interfaces/` directory only |
| Godoc | Every exported function documented |
| Accept interfaces | Return structs |
| Small interfaces | 1-3 methods max (Go idiom) |

---

## Reference Guide

### Concepts

| Topic | Reference | When to consult |
|-------|-----------|-----------------|
| **SOLID Overview** | [solid-principles.md](references/solid-principles.md) | Quick reference |
| **SRP** | [single-responsibility.md](references/single-responsibility.md) | Fat structs |
| **OCP** | [open-closed.md](references/open-closed.md) | Adding providers |
| **LSP** | [liskov-substitution.md](references/liskov-substitution.md) | Contracts |
| **ISP** | [interface-segregation.md](references/interface-segregation.md) | Fat interfaces |
| **DIP** | [dependency-inversion.md](references/dependency-inversion.md) | Injection |
| **Architecture** | [architecture-patterns.md](references/architecture-patterns.md) | Hex/modular |

### Templates

| Template | When to use |
|----------|-------------|
| [module.md](references/templates/module.md) | Feature module structure |
| [service.md](references/templates/service.md) | Business logic service |
| [interface.md](references/templates/interface.md) | Interface definition |
| [handler.md](references/templates/handler.md) | HTTP handler |
| [error.md](references/templates/error.md) | Custom errors |
| [test.md](references/templates/test.md) | Table-driven tests |

---

## Forbidden

| Anti-Pattern | Fix |
|--------------|-----|
| Files over `FUSE_SOLID_MAX_LINES` | Split by responsibility |
| Interfaces in impl files | Move to `interfaces/` directory |
| Fat interfaces (4+ methods) | Split into small interfaces |
| Flat `internal/` with several features, in a new project | Use `internal/modules/[feature]/` |
| `init()` for dependency wiring | Use constructor injection |
