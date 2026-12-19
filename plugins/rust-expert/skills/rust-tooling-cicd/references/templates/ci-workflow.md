---
name: ci-workflow
description: Complete GitHub Actions CI pipeline for a Rust workspace
keywords: template, github actions, ci, clippy, nextest, cargo-deny
---

# Complete GitHub Actions CI

## Usage

Copy to `.github/workflows/ci.yml`. Implements the canonical gate: fmt → clippy → deny → audit → nextest → doc-tests → coverage.

---

## `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

env:
  CARGO_TERM_COLOR: always
  CARGO_BUILD_WARNINGS: deny   # Cargo >= 1.97: denies lint warnings of local packages, keeps the build cache valid

jobs:
  quick:
    name: Format & Lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: dtolnay/rust-toolchain@stable
        with:
          components: rustfmt, clippy
      - uses: Swatinem/rust-cache@v2
      - run: cargo fmt --all -- --check
      - run: cargo clippy --all-targets --all-features -- -D warnings

  supply-chain:
    name: Supply Chain
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: dtolnay/rust-toolchain@stable
      - uses: taiki-e/install-action@v2
        with:
          tool: cargo-deny,cargo-audit
      - run: cargo deny check
      - run: cargo audit

  test:
    name: Test & Coverage
    runs-on: ubuntu-latest
    needs: quick
    steps:
      - uses: actions/checkout@v7
      - uses: dtolnay/rust-toolchain@stable
        with:
          components: llvm-tools-preview
      - uses: Swatinem/rust-cache@v2
      - uses: taiki-e/install-action@v2
        with:
          tool: cargo-nextest,cargo-llvm-cov
      # nextest does not run doc-tests — the two runs are one gate.
      - run: cargo nextest run --all-features --workspace
      - run: cargo test --doc --all-features --workspace
      - run: cargo llvm-cov --all-features --workspace --lcov --output-path lcov.info
      - uses: actions/upload-artifact@v7
        with:
          name: coverage
          path: lcov.info

  msrv:
    name: MSRV & Features
    runs-on: ubuntu-latest
    needs: quick
    steps:
      - uses: actions/checkout@v7
      - uses: dtolnay/rust-toolchain@stable
      - uses: taiki-e/install-action@v2
        with:
          tool: cargo-hack
      - run: cargo hack check --rust-version --workspace
      - run: cargo hack --feature-powerset --depth 2 check --workspace
```

---

## Notes

- `CARGO_BUILD_WARNINGS: deny` (Cargo `build.warnings`, stable since 1.97) turns lint warnings of local packages into errors across all jobs without the cache invalidation that `RUSTFLAGS: "-D warnings"` causes; the clippy step keeps its own `-- -D warnings`.
- Action versions checked on 2026-12-12: `actions/checkout` v7, `actions/upload-artifact` v7, `Swatinem/rust-cache` v2, `taiki-e/install-action` v2. Pin third-party actions to a commit SHA in production workflows.
- Keep `cargo-nextest` >= 0.9.150 (RUSTSEC-2026-0412).
- `Swatinem/rust-cache` caches `~/.cargo` and `target/` keyed on the lockfile.
- `taiki-e/install-action` fetches prebuilt tool binaries — far faster than `cargo install`.
- `supply-chain` runs independently (no `needs`) so a license/CVE issue surfaces even if lint is still running.
- Split `nextest run` and `test --doc` into two steps so a doc-test failure is visible on its own.
