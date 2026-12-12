## SOLID Skill per Stack (read before coding)
File size: `FUSE_SOLID_MAX_LINES` is the only ceiling (AGENTS.md RECURRING TRAPS); a legitimate fix that cannot fit is never skipped — report it to the owner. HTML page markup is exempt and content is never cut to meet a line count; other files are split, never trimmed (AGENTS.md RECURRING TRAPS "HTML is exempt").
- Any SOLID/DRY architecture or refactor task: MUST fully read and follow `$solid:solid-detection`, then the matching `solid-*` skill it selects.
- Document every exported function with language-appropriate JSDoc, PHPDoc, or equivalent API documentation.

| Agent | Skill | Interfaces |
|-------|-------|------------|
| nextjs-expert | `solid-nextjs/references/` | `modules/[feature]/src/interfaces/` |
| laravel-expert | `solid-php/references/` | `app/Contracts/` |
| swift-expert | `solid-swift/references/` | `Sources/Interfaces/` |
| react-expert | `solid-react/references/` | `modules/[feature]/src/interfaces/` |
| astro-expert | `solid-astro/references/` | `src/interfaces/` |
| other languages | `solid` plugin: `solid-detection` → `solid-{python,go,java,rust,ruby,csharp,generic}/references/` | per stack convention |

**Split:** `main.ts` + `validators.ts` + `types.ts` + `utils.ts` + `constants.ts`

## DRY (ZERO TOLERANCE)

Before ANY new code: apply `00-critical-rules` DRY Priority (grep first), then load the stack's SOLID skill — `$solid:solid-detection` routes to the right `solid-<stack>` (solid-nextjs, solid-react, solid-tanstack-start, solid-astro, solid-swift, solid-php, solid-go, solid-rust, solid-python, solid-java, solid-csharp, solid-ruby, solid-generic), which defines that stack's shared locations; extend/reuse what exists.
