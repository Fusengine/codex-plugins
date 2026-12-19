# Language Rules

## Next.js / TypeScript

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `modules/[feature]/src/interfaces/` |
| Shared interfaces | `modules/cores/interfaces/` |
| Forbidden | Interfaces in `components/`, `app/` |
| SOLID skill | `solid-nextjs` |

**Pattern detection**:
```regex
^(export )?(interface|type) \w+
```

## React / TypeScript

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `modules/[feature]/src/interfaces/` |
| Shared interfaces | `modules/cores/interfaces/` |
| Forbidden | Interfaces in `components/` files |
| SOLID skill | `solid-react` |

**Pattern detection**:
```regex
^(export )?(interface|type) \w+
```

## Generic TypeScript / Bun / Node.js

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `modules/[feature]/src/interfaces/` |
| Shared interfaces | `modules/cores/interfaces/` |
| Structure | Feature modules (new projects) |
| Forbidden | Interfaces in service/lib files |
| SOLID skill | `solid-generic` |

**Pattern detection**:
```regex
^(export )?(interface|type) \w+
```

## Laravel / PHP

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | With modules: `FuseCore/[Module]/App/Contracts/`; plain Laravel: `app/Contracts/` |
| Shared interfaces | With modules: `FuseCore/Core/App/Contracts/`; plain Laravel: `app/Contracts/` |
| Structure | FuseCore modules when `FuseCore/` exists, else the standard `app/` folders |
| Forbidden | Interfaces outside Contracts/ |
| SOLID skill | `solid-php` |

**Pattern detection**:
```regex
^interface \w+
```

## Swift

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `Features/[Feature]/Protocols/` |
| Shared interfaces | `Core/Protocols/` |
| Structure | Feature modules (new projects) |
| Forbidden | Protocols outside Protocols/ |
| SOLID skill | `solid-swift` |

**Pattern detection**:
```regex
^protocol \w+
```

## Java

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `modules/[feature]/interfaces/` |
| Shared interfaces | `modules/core/interfaces/` |
| Structure | Feature modules (new projects) |
| Forbidden | Interfaces in impl files |
| SOLID skill | `solid-java` |

**Pattern detection**:
```regex
^(public )?(interface) \w+
```

## Go

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `internal/modules/[feature]/interfaces/` |
| Shared interfaces | `internal/core/interfaces/` |
| Structure | Feature modules (new projects) |
| Forbidden | Interfaces in impl files |
| SOLID skill | `solid-go` |

**Pattern detection**:
```regex
^type \w+ interface \{
```

## Ruby

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `app/modules/[feature]/contracts/` |
| Shared interfaces | `app/modules/core/contracts/` |
| Structure | Feature modules (new projects) |
| Forbidden | Contracts in model files |
| SOLID skill | `solid-ruby` |

**Pattern detection**:
```regex
^module \w+Contract
```

## Rust

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `src/modules/[feature]/traits.rs` |
| Shared interfaces | `src/core/traits.rs` |
| Structure | Feature modules (new projects) |
| Forbidden | Traits in impl files |
| SOLID skill | `solid-rust` |

**Pattern detection**:
```regex
^pub trait \w+
```

## Python

| Rule | Value |
|------|-------|
| File limit | `FUSE_SOLID_MAX_LINES` |
| Interface location | `src/modules/[feature]/interfaces/` |
| Shared interfaces | `src/core/interfaces/` |
| Forbidden | ABC outside interfaces/ |
| SOLID skill | `solid-python` |

**Pattern detection**:
```regex
class \w+\(.*ABC.*\)
```

## Line Counting

Exclude from count:
- Blank lines
- Comments (`//`, `/* */`, `#`, `"""`)
- Import statements (optional)

```bash
# TypeScript/Go/Rust/Swift
grep -v '^\s*$\|^\s*//\|^\s*/\*\|^\s*\*' file

# PHP
grep -v '^\s*$\|^\s*//\|^\s*#\|^\s*/\*\|^\s*\*' file

# Python
grep -v '^\s*$\|^\s*#\|^\s*"""' file
```
