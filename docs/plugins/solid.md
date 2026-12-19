# fuse-solid

SOLID principles orchestrator for multi-language projects.

## Agents

| Agent | Description |
|-------|-------------|
| `solid-orchestrator` | Detects project type, applies rules |

## Skills

| Skill | Description |
|-------|-------------|
| `solid-detection` | Multi-language detection rules |

## Project Detection

| Config File | Language | Rules |
|-------------|----------|-------|
| `next.config.*` | TypeScript | solid-nextjs |
| `composer.json` | PHP | solid-php |
| `Package.swift` | Swift | solid-swift |
| `package.json` + React | TypeScript | solid-react |

## Universal Rules

1. **Single Responsibility** - One reason to change
2. **Open/Closed** - Open for extension, closed for modification
3. **Liskov Substitution** - Subtypes must be substitutable
4. **Interface Segregation** - Many specific interfaces
5. **Dependency Inversion** - Depend on abstractions

## File Size Limits

One ceiling for every language: `FUSE_SOLID_MAX_LINES`, enforced by the hook. Split by role well before it.

## Interface Locations

| Framework | Location |
|-----------|----------|
| Next.js, React, TypeScript | `modules/[feature]/src/interfaces/` |
| TanStack Start, Astro | `src/modules/[feature]/src/interfaces/` |
| Laravel with modules | `FuseCore/[Module]/App/Contracts/` |
| Plain Laravel | `app/Contracts/` |
| PHP | `src/Contracts/` |
| Swift | `Features/[Feature]/Protocols/` |
| Go | `internal/modules/[feature]/interfaces/` |

Shared interfaces, the other languages and the rule itself: `plugins/codex-rules/rules/04-solid-dry-rules.md`. An existing project keeps its own layout.
