---
name: modules-workspaces
description: go.mod directives and go.work multi-module workspaces
when-to-use: Editing go.mod, wiring a multi-module repo, or choosing workspace vs replace
keywords: go.mod, go.work, workspace, module, require, toolchain, replace, GOWORK
priority: high
related: golangci-lint-v2.md
---

# Go Modules & Workspaces

**Load when:** editing `go.mod`/`go.work`, setting up multi-module development, or deciding between workspaces and `replace` directives.

## Overview

`go.mod` defines a single module; `go.work` groups several on-disk modules as main modules for minimal version selection, so you can develop across them without polluting each `go.mod` with `replace` directives.
Source: https://go.dev/ref/mod

---

## go.mod Directives

| Directive | Purpose |
|-----------|---------|
| `module` | Main module path (exactly one; `/v2+` suffix for major versions ≥2) |
| `go` | Minimum Go version semantics; mandatory min since Go 1.21 |
| `toolchain` | Suggested toolchain; cannot be lower than the `go` directive |
| `require` | Minimum version of a dependency (`// indirect` added automatically) |
| `exclude` / `replace` / `retract` | Block, substitute, or withdraw versions (main module only) |
| `tool` (Go 1.24+) | Register a package for `go tool` |

> Go 1.26: `go mod init` now writes a lower `go` line — release `1.N` produces `go 1.(N-1).0`. Source: https://go.dev/doc/go1.26
>
> Go 1.27: for modules declaring `go 1.27`+, `go mod tidy` merges duplicate `require` blocks into at most two (direct, then indirect), preserving attached comments. Source: https://go.dev/doc/go1.27

---

## go.work Directives

| Directive | Purpose |
|-----------|---------|
| `go` | Toolchain version for the workspace (required, at most one) |
| `use` | Add an on-disk module by path to `go.mod`'s directory (no recursion into subdirs) |
| `replace` | Override module contents; wildcard replace overrides per-module `go.mod` replaces |
| `toolchain` / `godebug` | Suggested toolchain / workspace-wide GODEBUG settings |

```
go 1.27.0
toolchain go1.27.5

use (
    ./module-a
    ./module-b
)

replace example.com/x/net => ./fork/net
```
Source: https://go.dev/ref/mod

---

## Patched Toolchain Minimums (checked 2026-12-12)

Each Go major release is supported until two newer majors exist, so Go 1.27 and 1.26 are supported today. Security fixes ship as minor revisions; a build is only as patched as the toolchain that compiled it, because the standard library is compiled into the binary.

| Supported line | Patched minimum | Security fixes since the first release of the line |
|----------------|-----------------|-----------------------------------------------------|
| Go 1.27 | **1.27.5** (2026-12-08) | 1.27.2: `go` command, `crypto/tls`, `html/template`, `net/http`, `net/textproto`, `os`. 1.27.3: `crypto/x509`. 1.27.4: cgo, `go` command, compiler, linker, `net/http`. 1.27.5: `encoding/json`, `encoding/json/v2`, `mime`, `mime/multipart`, `net/http` |
| Go 1.26 | **1.26.12** (2026-12-08) | Security fixes in most releases from 1.26.1 to 1.26.12 (not 1.26.7, 1.26.8) across `crypto/tls`, `crypto/x509`, `net/http`, `mime`, `mime/multipart` and others; 1.26.12 carries the `mime`, `mime/multipart` and `net/http` fixes, and no `encoding/json` fix (that one is 1.27.5 only) |

Sources: https://go.dev/doc/devel/release (release history), https://go.dev/dl/?mode=json (current stable per line).

Declare the minimum with the `toolchain` directive, written by the `go` command itself:

```bash
go get toolchain@go1.27.5    # Go 1.27 line: adds `toolchain go1.27.5` below `go 1.27.0`
go get toolchain@go1.26.12   # Go 1.26 line
go version -m ./bin/app      # confirm which toolchain built a released binary
```

Rules that decide whether the directive actually protects you (https://go.dev/ref/mod, https://go.dev/doc/toolchain):

- The `toolchain` version cannot be lower than the `go` line.
- It only has an effect when the module is the main module, and only when the local toolchain is older than the suggested one and `GOTOOLCHAIN` allows switching (`auto`, the default in standard toolchains). With `GOTOOLCHAIN=local` an older local toolchain is not replaced.
- Applications and services: set `toolchain` to the patched minimum, and build CI and release images with that version or newer. The directive switches the local `go` command only; `actions/setup-go` exports `GOTOOLCHAIN=local`, so in CI the installed version must already be the patched one (`go-version-file: go.mod` installs the directive's version; an explicit older `go-version` silently wins).
- Libraries: keep the `go` line at the real language minimum (a higher `go` line forces every consumer to upgrade) and leave patching to the application's `toolchain` line.

---

## Workspace Commands

| Command | Effect |
|---------|--------|
| `go work init [dirs...]` | Create `go.work` with initial `use` entries |
| `go work use [dir]` | Add a module directory to the workspace |
| `go work sync` | Push the workspace build list back into each module's `go.mod` |
| `go env GOWORK` | Show the active `go.work` (empty if not in workspace mode) |

`GOWORK=off` disables workspace mode; `GOWORK=/path/to/x.work` selects an explicit file.

---

## Decision Guide

```
Need to use local, unreleased versions of related modules?
├── Only on your machine / temporary → go.work (do not commit)
├── Modules developed exclusively together → go.work (may commit)
└── A single dependency permanently forked → replace in go.mod
```

---

## Best Practices

### DO
- Set a `toolchain` directive at the patched minimum (see above) for reproducible, patched CI builds
- Use `go work use` to onboard a new local module quickly
- Run `go work sync` before committing per-module `go.mod` changes

### DON'T
- Commit `go.work` when modules are also built against external modules — it can make CI test wrong versions
- Add `replace` directives to every `go.mod` for local dev — use a workspace instead
- Expect `use ./parent` to include nested modules; each needs its own `use`

---

## Common Mistakes

| Mistake | Fix |
|---------|-----|
| CI resolves unexpected versions | A committed `go.work` overrides deps; set `GOWORK=off` in CI or don't commit it |
| `go.mod` `go` line above toolchain | Raise the `toolchain` directive or lower the `go` line |
| Major-version import fails | Module path must end in `/v2`, `/v3`, … for versions ≥ 2 |

## Related Templates

- [ci-workflow.md](templates/ci-workflow.md) - Sets `GOWORK` and matrix Go versions in CI
