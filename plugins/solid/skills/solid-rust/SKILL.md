---
name: solid-rust
description: "Use when writing or refactoring Rust code, structuring src/modules/[feature]/ layers, or defining traits.rs interfaces (SOLID, files within FUSE_SOLID_MAX_LINES)."
---

<objective>
SOLID Rust enforces a modular architecture for Rust 2024 edition: every feature lives under `src/modules/[feature]/` (handler.rs, service.rs, repository.rs, traits.rs, model.rs) with shared code in `src/core/`, traits live only in `traits.rs` (feature) or `src/core/traits.rs` (shared), generics use trait bounds instead of concrete types, `thiserror` handles custom errors, and every public item carries a rustdoc `///` comment.

Before writing any new code it requires a DRY check against `src/core/`. See `solid-principles.md` for the overview, the per-principle references for SRP/OCP/LSP/ISP/DIP detail, and the templates for module/service/trait/handler/error/test scaffolding.
</objective>

# SOLID Rust - Modular Architecture

## Agent Workflow (mandatory)

Before any implementation, spawn 3 agents in parallel, one `spawn_agent` call each:

1. **explore-codebase** - Analyze existing architecture
2. **research-expert** - Verify Rust docs via Context7
3. **sniper** - Post-implementation validation

---

## DRY - Reuse Before Creating (mandatory)

**Before writing any new code:**
1. **Grep the codebase** for similar traits, services, or logic
2. Check the shared location: `src/core/`
3. If similar code exists -> extend/reuse instead of duplicate
4. If code will be used by 2+ features -> create it in `src/core/`

---

## Architecture

```text
src/
├── core/                  # Shared by several modules: traits.rs, error.rs, config.rs
└── modules/[feature]/
    ├── mod.rs             # Public API of the module
    ├── handler.rs         # HTTP, thin
    ├── service.rs         # Business logic
    ├── repository.rs      # Data access
    ├── traits.rs          # Traits only
    ├── model.rs           # Domain models
    └── error.rs
```

A new project follows this tree; an existing one keeps its own layout (rule `04-solid-dry-rules`).

---

## Critical Rules (mandatory)

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Handlers | Thin, delegate to services |
| Traits | `traits.rs` only (shared: `src/core/traits.rs`), or a `traits/` folder when it grows |
| Rustdoc | `///` on every public item |
| Error handling | Use `thiserror` for custom errors |
| Generics | Use trait bounds, not concrete types |

---

## Reference Guide

### Concepts

| Topic | Reference | When to consult |
|-------|-----------|-----------------|
| **SOLID Overview** | [solid-principles.md](references/solid-principles.md) | Quick reference |
| **SRP** | [single-responsibility.md](references/single-responsibility.md) | Fat structs |
| **OCP** | [open-closed.md](references/open-closed.md) | Adding impls |
| **LSP** | [liskov-substitution.md](references/liskov-substitution.md) | Trait contracts |
| **ISP** | [interface-segregation.md](references/interface-segregation.md) | Fat traits |
| **DIP** | [dependency-inversion.md](references/dependency-inversion.md) | Generics/DI |
| **Architecture** | [architecture-patterns.md](references/architecture-patterns.md) | Modular crate |

### Templates

| Template | When to use |
|----------|-------------|
| [module.md](references/templates/module.md) | Feature module structure |
| [service.md](references/templates/service.md) | Business logic service |
| [trait-def.md](references/templates/trait-def.md) | Trait definition |
| [handler.md](references/templates/handler.md) | HTTP handler (Axum) |
| [error.md](references/templates/error.md) | Custom errors (thiserror) |
| [test.md](references/templates/test.md) | Unit + integration tests |

---

## Forbidden

| Anti-Pattern | Fix |
|--------------|-----|
| Files over `FUSE_SOLID_MAX_LINES` | Split by responsibility |
| Traits in impl files | Move to `traits.rs` |
| `Box<dyn Any>` | Use proper trait bounds |
| Flat `src/` in a new project | Use `src/modules/[feature]/` |
| Unwrap in library code | Use `Result<T, E>` |
