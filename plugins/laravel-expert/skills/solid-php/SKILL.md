---
name: solid-php
description: Use when applying SOLID principles to Laravel 13 / PHP 8.3+ code — file size limits, interface placement, or PHPDoc enforcement.
---

<objective>
Enforces SOLID principles and DRY on Laravel 13 + PHP 8.3+ code: source files
within `FUSE_SOLID_MAX_LINES` and split by responsibility, interfaces separated into
FuseCore/[Module]/App/Contracts/ (or FuseCore/Core/App/Contracts/ for shared
ones), and mandatory PHPDoc on all public methods. Auto-detects Laravel vs
FuseCore modular architecture and routes code placement accordingly
(Controllers/Requests/Actions/Services/Repositories/DTOs/Contracts/Events/
Policies), with anti-pattern detection (fat classes, business logic in
models, concrete dependencies, missing strict_types) and refactoring
guidance per SOLID principle (SRP/OCP/LSP/ISP/DIP).
</objective>

# SOLID PHP - Laravel 13 + PHP 8.3

## Agent Workflow (mandatory)

Before any implementation, spawn 2 agents in parallel, one `spawn_agent` call each, plus one MCP tool call:

1. **explore-codebase** - Analyze existing architecture
2. **research-expert** - Verify Laravel/PHP docs via Context7
3. **mcp__context7__query-docs** - Check SOLID patterns

After implementation, run **sniper** for validation.

---

## DRY - Reuse Before Creating (mandatory)

**Before writing any new code:**
1. **Grep the codebase** for similar class names, methods, or logic
2. Check shared locations: `FuseCore/Core/App/Services/`, `FuseCore/Core/App/Traits/`, `FuseCore/Core/App/Contracts/` (plain Laravel: the same folders under `app/`)
3. If similar code exists → extend/reuse instead of duplicate
4. If code will be used by 2+ features → create it in shared Services or Traits
5. Extract repeated logic (3+ occurrences) into shared helpers or Traits
6. Verify no duplication introduced after writing

---

## Auto-Detection

| Files Detected | Architecture | Module interfaces | Shared interfaces |
|----------------|--------------|-------------------|-------------------|
| `FuseCore/` directory, `module.json` in modules | FuseCore modular | `FuseCore/[Module]/App/Contracts/` | `FuseCore/Core/App/Contracts/` |
| `artisan` without `FuseCore/` | Plain Laravel | `app/Contracts/` | `app/Contracts/` |
| `composer.json` without `artisan` | Plain PHP | `src/Contracts/` | `src/Contracts/` |

**Verification**: `php artisan --version` → Laravel 13.x
**Structure**: what is on disk decides, new project included (rule `04-solid-dry-rules`). FuseCore modules: tree below. Plain Laravel: [laravel12-structure.md](references/laravel12-structure.md); never add FuseCore to it unasked.

---

## Where to Put Code (FuseCore Modular)

```text
FuseCore/
├── Core/                      # Shared by several modules: App/{Contracts,Services,Traits}/ and its own module.json
└── [Module]/
    ├── App/
    │   ├── Http/Controllers/  # HTTP handling
    │   ├── Http/Requests/     # Validation
    │   ├── Http/Resources/    # API output
    │   ├── Actions/           # Single action
    │   ├── Services/          # Business logic
    │   ├── Repositories/      # Data access
    │   ├── Models/            # Relations and casts
    │   ├── DTOs/              # Data transfer
    │   ├── Contracts/         # Interfaces only
    │   ├── Events/
    │   └── Policies/          # Authorization
    ├── Database/migrations/
    ├── Resources/React/       # Module frontend
    ├── Routes/api.php
    └── module.json
```

---

## Decision Tree: Which Pattern?

| Need | Pattern | Location |
|------|---------|----------|
| HTTP handling | Controller | Controllers/ |
| Validation | FormRequest | Requests/ |
| Single operation | Action | Actions/ |
| Complex logic | Service | Services/ |
| Data access | Repository | Repositories/ |
| Data structure | DTO | DTOs/ |
| Abstraction | Interface | Contracts/ |

---

## Critical Rules (mandatory)

### 1. Files within `FUSE_SOLID_MAX_LINES`
- **Split well before the hook ceiling** - never work around it
- Controllers: HTTP concerns only
- Models: relations + casts only
- Services: business logic only

### 2. Interfaces Separated
One interface per file (`UserRepositoryInterface.php`), in the `Contracts/` folder given by Auto-Detection, never in an implementation file.

### 3. PHPDoc Mandatory
```php
/**
 * Create a new user from DTO.
 *
 * @param CreateUserDTO $dto User data transfer object
 * @return User Created user model
 * @throws ValidationException If email already exists
 */
public function create(CreateUserDTO $dto): User
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to consult |
|-------|-----------|-----------------|
| **SOLID Overview** | [solid-principles.md](references/solid-principles.md) | Quick reference all principles |
| **SRP** | [single-responsibility.md](references/single-responsibility.md) | File too long, fat controller/model |
| **OCP** | [open-closed.md](references/open-closed.md) | Adding payment methods, channels |
| **LSP** | [liskov-substitution.md](references/liskov-substitution.md) | Interface contracts, swapping providers |
| **ISP** | [interface-segregation.md](references/interface-segregation.md) | Fat interfaces, unused methods |
| **DIP** | [dependency-inversion.md](references/dependency-inversion.md) | Tight coupling, testing, mocking |
| **Anti-Patterns** | [anti-patterns.md](references/anti-patterns.md) | Code smells detection |
| **Decisions** | [decision-guide.md](references/decision-guide.md) | Pattern selection |
| **PHP 8.5** | [php85-features.md](references/php85-features.md) | Modern PHP features |
| **Structure** | [laravel12-structure.md](references/laravel12-structure.md) | Standard Laravel |
| **FuseCore** | [fusecore-structure.md](references/fusecore-structure.md) | Modular architecture |

### Templates

| Template | When to use |
|----------|-------------|
| [code-templates.md](references/templates/code-templates.md) | Service, DTO, Repository, Interface |
| [controller-templates.md](references/templates/controller-templates.md) | Controller, Action, FormRequest, Policy |
| [refactoring-guide.md](references/templates/refactoring-guide.md) | Step-by-step migration from legacy code |

---

## Forbidden

| Anti-Pattern | Detection | Fix |
|--------------|-----------|-----|
| Files above `FUSE_SOLID_MAX_LINES` | Line count | Split into smaller files |
| Controllers with business logic | Code review | Extract to Service |
| Interfaces in impl files | Location | Move to `Contracts/` (see Auto-Detection) |
| Business logic in Models | Code in model | Extract to Service |
| Concrete dependencies | `new Class()` | Inject via ModuleServiceProvider |
| Missing PHPDoc | No doc block | Add documentation |
| Missing strict_types | No declare | Add to all files |
| Fat classes | > 5 public methods | Split responsibilities |
| Duplicated logic | Same code in 2+ files | Extract to Service/Trait |
| No Grep before coding | Creating without search | Grep codebase first |

---

## Best Practices

| DO | DON'T |
|----|-------|
| Use constructor property promotion | Use property assignment |
| Depend on interfaces | Depend on concrete classes |
| Use `final readonly class` | Use mutable classes |
| Use `declare(strict_types=1)` | Skip type declarations |
| Split well before `FUSE_SOLID_MAX_LINES` | Wait until the hook blocks |
| Use DTOs for data transfer | Use arrays |

---

## Laravel 13 Notes

### PHP 8.3 minimum
Laravel 13 requires PHP 8.3 (was 8.2 on L12). SOLID-friendly features:

- **`readonly` classes**: `final readonly class UserDto` (full immutability)
- **Typed class constants**: `const int MAX_RETRIES = 3;`
- **`#[\Override]` attribute**: explicitly declares an override of a parent method (catches typos)
- Native **`json_validate()`** (faster than `json_decode` + try/catch)
- **Dynamic class constant fetch**: `$class::{$name}`

```php
use Override;

final readonly class PaymentService implements PaymentContract
{
    public const int DEFAULT_TIMEOUT = 30;

    public function __construct(
        private StripeClient $stripe,
        private LoggerInterface $logger,
    ) {}

    #[Override]
    public function process(PaymentDto $payment): PaymentResult
    {
        // ...
    }
}
```

### Stricter SOLID rules for L13
- Prefer `final readonly class` for all DTOs/Value Objects
- Use `#[\Override]` on every inherited method (caught in CI)
- Type constants (`const string ROLE = 'admin';`)
