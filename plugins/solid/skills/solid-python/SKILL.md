---
name: solid-python
description: "Use when writing or refactoring Python code, structuring modules/[feature]/ layers, or defining Protocol-based interfaces (SOLID, files within FUSE_SOLID_MAX_LINES)."
---

<objective>
SOLID Python enforces a modular architecture for Python 3.15+: every feature lives under `src/modules/[feature]/` (routes, services, repositories, interfaces, models) with shared code in `src/core/`, interfaces are defined with `typing.Protocol` and live only in `interfaces/` directories, type hints are mandatory on every signature, and every public function carries a docstring.

Before writing any new code it requires a DRY check against `src/core/services` and `src/core/interfaces`. See `principles.md` for the 5 SOLID principles and `patterns.md` for directory layout, testing, and typing conventions.
</objective>

# SOLID Python - Modular Architecture

## Agent Workflow (mandatory)

Before any implementation, spawn 3 agents in parallel, one `spawn_agent` call each:

1. **explore-codebase** - Analyze existing architecture
2. **research-expert** - Verify Python docs via Context7
3. **sniper** - Post-implementation validation

---

## DRY - Reuse Before Creating (mandatory)

**Before writing any new code:**
1. **Grep the codebase** for similar interfaces, services, or logic
2. Check shared locations: `src/core/services/`, `src/core/interfaces/`
3. If similar code exists -> extend/reuse instead of duplicate
4. If code will be used by 2+ features -> create it in `src/core/`

---

## Architecture

```text
src/
├── core/                  # Shared by several modules: services/, interfaces/, models/
└── modules/[feature]/
    ├── routes/            # HTTP, thin
    ├── services/          # Business logic
    ├── repositories/      # Data access
    ├── interfaces/        # Protocols and ABCs only
    └── models/            # Domain models
```

A new project follows this tree; an existing one keeps its own layout (rule `04-solid-dry-rules`).

---

## Critical Rules (mandatory)

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Routes | Thin, delegate to services |
| Interfaces | `interfaces/` directory only |
| Docstrings | Every public function documented |
| Type hints | Mandatory on all signatures |
| Protocols | Use `typing.Protocol` for interfaces |
| Small interfaces | 1-3 methods max |

---

## Reference Guide

| Topic | Reference | When to consult |
|-------|-----------|-----------------|
| **SOLID Principles** | [principles.md](references/principles.md) | Quick reference for all 5 principles |
| **Patterns & Structure** | [patterns.md](references/patterns.md) | Directory layout, testing, typing |

---

## Forbidden

| Anti-Pattern | Fix |
|--------------|-----|
| Files over `FUSE_SOLID_MAX_LINES` | Split by responsibility |
| Interfaces in impl files | Move to `interfaces/` directory |
| Fat interfaces (4+ methods) | Split into small Protocols |
| Flat `src/` in a new project | Use `src/modules/[feature]/` |
| Concrete dependencies | Use Protocol + dependency injection |
| Missing type hints | Add type annotations to all signatures |
