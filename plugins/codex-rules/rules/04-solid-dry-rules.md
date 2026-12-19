## SOLID Skill per Stack (read before coding)
File size: `FUSE_SOLID_MAX_LINES` is the only ceiling (AGENTS.md RECURRING TRAPS); a legitimate fix that cannot fit is never skipped — report it to the owner. HTML page markup is exempt and content is never cut to meet a line count; other files are split, never trimmed (AGENTS.md RECURRING TRAPS "HTML is exempt").
- Any SOLID/DRY architecture or refactor task: MUST fully read and follow `$solid:solid-detection`, then the matching `solid-*` skill it selects.
- Document every exported function with language-appropriate JSDoc, PHPDoc, or equivalent API documentation.
- **Modular code:** one module = one role behind a clear interface. A feature's folder holds everything it needs, sorted by role; shared code goes to the shared folder (`00-critical-rules` DRY Priority). Each SOLID skill shows the tree with its language's names.
- **Interfaces separated:** an interface used by one module stays in that module; used by several, it goes to the shared folder (table below).
- **Translations in JSON:** visible text never sits in the code. One JSON file per language in each module (`i18n/<lang>.json`, the same keys in every language); text shared by several modules goes in the shared module. The languages are the project's. Exceptions, because the tools require them: Laravel's own framework files (`validation.php`…), Apple `.xcstrings`, Android `strings.xml`.
- **An existing project keeps its own layout and translation format:** the trees are for new projects; move only what a hook blocks.

| Agent | Skill | Interfaces of one module | Shared interfaces |
|-------|-------|--------------------------|-------------------|
| nextjs-expert | `solid-nextjs/references/` | `modules/[feature]/src/interfaces/` | `modules/cores/interfaces/` |
| react-expert | `solid-react/references/` | `modules/[feature]/src/interfaces/` | `modules/cores/interfaces/` |
| tanstack-start-expert | `solid-tanstack-start/references/` | `src/modules/[feature]/src/interfaces/` | `src/modules/cores/interfaces/` |
| astro-expert | `solid-astro/references/` | `src/modules/[feature]/src/interfaces/` | `src/interfaces/` |
| laravel-expert, with modules | `solid-php/references/` | `FuseCore/[Module]/App/Contracts/` | `FuseCore/Core/App/Contracts/` |
| laravel-expert, plain Laravel | `solid-php/references/` | `app/Contracts/` | `app/Contracts/` |
| php-expert | `solid-php/references/` | `src/Contracts/` | `src/Contracts/` |
| swift-expert | `solid-swift/references/` | `Features/[Feature]/Protocols/` | `Core/Protocols/` |
| go-expert | `solid-go/references/` | `internal/modules/[feature]/interfaces/` | `internal/core/interfaces/` |
| other languages | `solid` plugin: `solid-detection` → `solid-{python,java,rust,ruby,csharp,generic}/references/` | in the skill | in the skill |

**Split** a file by role into that tree: types in `interfaces/`, then validators, utils, constants.

## DRY (ZERO TOLERANCE)

Before ANY new code: apply `00-critical-rules` DRY Priority (grep first), then load the stack's SOLID skill — `$solid:solid-detection` routes to the right `solid-<stack>` (solid-nextjs, solid-react, solid-tanstack-start, solid-astro, solid-swift, solid-php, solid-go, solid-rust, solid-python, solid-java, solid-csharp, solid-ruby, solid-generic), which defines that stack's shared locations; extend/reuse what exists.
