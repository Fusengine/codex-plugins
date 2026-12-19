---
name: crate-decision-map
description: Per-domain crate choices for Rust with selection criteria, error strategy, and observability
when-to-use: Load when picking a crate for serialization, CLI, HTTP, errors, or logging
keywords: serde, clap, reqwest, thiserror, anyhow, tracing, crate selection
priority: high
related: db-and-async.md
---

# Crate Decision Map

## Overview

Rust's ecosystem has settled on de-facto standards for most domains. Defaulting to them buys documentation, interop, and maintenance. The judgment calls are error handling (library vs app) and database access (see db-and-async.md).

---

## Key Concepts

| Domain | Standard | Why it won |
|--------|----------|-----------|
| **Serialization** | `serde` + `serde_json` | Derive macros, format-agnostic, universal ecosystem support |
| **CLI** | `clap` derive | Struct-driven parsing, auto help/version, subcommands |
| **Async runtime** | `tokio` | Largest ecosystem, the default most libraries assume |
| **HTTP client** | `reqwest` | Async, JSON, TLS, built on hyper |
| **Errors (lib)** | `thiserror` | Zero-cost derive of typed error enums |
| **Errors (app)** | `anyhow` | `Result<T>` with `.context()`, no enum boilerplate |
| **Observability** | `tracing` | Async-aware spans, structured fields, subscriber ecosystem |

---

## The serde 2.0 caveat

`serde 2.0` is **discussed but not released**. Today, depend on `serde = "1"`. Writing `2` will not resolve. Re-check crates.io before assuming any new major has shipped — that is the one fact most likely to be stale in this document.

---

## Security floors (RustSec, read 2026-12-12)

Resolve at least these versions. Source: `github.com/rustsec/advisory-db` (HEAD of 2026-12-11) and
crates.io. Re-run `cargo audit` / `cargo deny check advisories` — this table dates quickly.

| Crate | Minimum | Advisory | Why |
|-------|---------|----------|-----|
| `tokio` | 1.54.1 (current 1.54.2) | RUSTSEC-2026-0384, -0386 | 1.54.0 is yanked: `Interval` use-after-free on the multi-threaded runtime; `AsyncFd` constructors unsound (fixed in 1.51.6 and 1.53.3+) |
| `serde_json` | 1.0.157 | RUSTSEC-2026-0649, -0650, -0659 | `RawValue` from a `Map` skips validation; `RawValue` bypasses the nesting limit (stack overflow); UB on `bool` map keys |
| `anyhow` | 1.0.103 | RUSTSEC-2026-0190 | unsound `downcast_mut` |
| `tracing-subscriber` | 0.3.20 | RUSTSEC-2025-0055 | user input can poison logs with ANSI escape sequences |
| `sqlx` | 0.8.1 (0.9.x current) | RUSTSEC-2024-0363 | binary-protocol misinterpretation from truncating casts |
| `h2` (via hyper, axum, reqwest) | 0.4.16 | RUSTSEC-2026-0258 | unbounded empty DATA frames |
| `rustls` / `rustls-webpki` (via reqwest, sqlx TLS) | 0.23.46 / 0.103.16 | RUSTSEC-2026-0346 to -0349, -0382 | secrets in `Debug`, ECH data leak, key-exchange downgrade, certificate distrust |
| `aws-lc-sys` (reqwest `rustls` backend) | 0.39.0 | RUSTSEC-2026-0044, -0048 | X.509 name-constraint and CRL scope bypasses |
| `libsqlite3-sys` (SQLite through sqlx or diesel) | 0.39.0 — resolvable only with sqlx >= 0.9.1 or diesel 2.4.1 | RUSTSEC-2026-0459 | uninitialized-memory disclosure with WAL; sqlx-sqlite 0.8.x and 0.9.0 and diesel 2.3.10 cap `libsqlite3-sys` below 0.38 (crates.io dependency metadata, 2026-12-12), so a lockfile on those cannot take the fix |
| `diesel` / `diesel-async` | 2.3.10 / 0.9.0 | RUSTSEC-2026-0172, -0138 | use-after-free on SQLite deserialization; unsound MySQL date/time serialization |
| `bytes`, `url` (transitive) | 1.11.1, 2.5.9 | RUSTSEC-2026-0007, -0592 | `BytesMut::reserve` overflow; `Url::origin()` stack overflow |
| `cargo-nextest` (tool) | 0.9.150 | RUSTSEC-2026-0412 | code execution when rerunning from a portable recording |

Maintenance status, same source: `async-std` is discontinued (RUSTSEC-2025-0052), `bincode`
is unmaintained (RUSTSEC-2025-0141), `serde_yml` is unsound and unmaintained
(RUSTSEC-2025-0068); `serde_yaml` is deprecated on crates.io (0.9.34+deprecated).

---

## Error strategy: the one real decision

| Context | Crate | Rule |
|---------|-------|------|
| Library (published API) | `thiserror` | Callers must `match` on your error → give them a typed enum |
| Application / binary | `anyhow` | You just propagate with context → `anyhow::Result<T>` |

Never return `anyhow::Error` from a library: it erases the type and forces downstream crates to string-match. `thiserror` costs a few lines of derive and keeps errors matchable.

---

## Decision Guide

```
What am I building?
├── A published library → thiserror for errors, minimal deps
└── An application/binary → anyhow for errors, tokio runtime

Which serialization format?
├── JSON → serde + serde_json
├── TOML → serde + toml
├── YAML → serde_norway (RustSec's suggested fork: serde_yaml is deprecated, serde_yml is unsound)
└── Binary → serde + postcard (bincode is unmaintained, RUSTSEC-2025-0141)
```

---

## Observability

Use `tracing` for instrumentation and `tracing-subscriber` to configure output (env-filter, JSON, fmt). Prefer `#[tracing::instrument]` on async functions over ad-hoc `println!`; spans carry context across `.await` points where a logger cannot.

---

## Best Practices

### Do
- Default to the standard unless a concrete constraint rules it out
- Verify the current version on crates.io and against the security floors above before writing it
- Enable only the tokio/reqwest features you need (they are large)
- Choose `thiserror` vs `anyhow` by library-vs-app, not by taste

### Don't
- Write `serde = "2"` (unreleased)
- Leak `anyhow::Error` through a public API
- Pull `reqwest` default features when you only need JSON over rustls

---

## Common Mistakes

| Mistake | Fix |
|---------|-----|
| Library returns `anyhow::Error` | Define a `thiserror` enum |
| `serde = "2"` in Cargo.toml | Use `serde = "1"` |
| Guessing a crate's patch version | Look it up on crates.io / Context7 |

---

## Related References

- [db-and-async.md](db-and-async.md) - Database and runtime choices

## Related Templates

- [cargo-toml-stack.md](templates/cargo-toml-stack.md) - Complete web-service manifest
