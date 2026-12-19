---
name: cargo-toml-stack
description: Complete Cargo.toml for an async Rust web service using the de-facto standard crates
keywords: template, Cargo.toml, tokio, axum, sqlx, serde, tracing
---

# Complete Web-Service Manifest

## Usage

A production-shaped `Cargo.toml` for an async HTTP service. **Every version below is illustrative** — confirm the current release on crates.io or via Context7 before committing.

---

## `Cargo.toml`

```toml
[package]
name = "my-service"
version = "0.1.0"
edition = "2024"
rust-version = "1.94"   # sqlx 0.9 requires Rust >= 1.94

[dependencies]
# --- Async runtime (enable only needed features) ---
tokio = { version = "1.54.2", features = ["rt-multi-thread", "macros", "net", "signal"] }   # >= 1.54.1: 1.54.0 is yanked (RUSTSEC-2026-0384)

# --- Web server (inbound) ---
axum = "0.8"
tower = "0.5"
tower-http = { version = "0.7", features = ["trace"] }

# --- HTTP client (outbound), rustls + JSON only ---
reqwest = { version = "0.13", default-features = false, features = ["json", "rustls"] }   # 0.13 renamed `rustls-tls` -> `rustls`

# --- Serialization ---
serde = { version = "1", features = ["derive"] }   # note: 2.0 is not released
serde_json = "1.0.157"                             # floor: RUSTSEC-2026-0649/0650/0659

# --- Database: sqlx (async, compile-time-checked SQL) ---
sqlx = { version = "0.9", default-features = false, features = ["runtime-tokio", "tls-rustls-ring-webpki", "postgres", "macros"] }

# --- Errors: anyhow because this is an application binary ---
anyhow = "1.0.103"                                 # floor: RUSTSEC-2026-0190

# --- Observability ---
tracing = "0.1"
tracing-subscriber = { version = "0.3.20", features = ["env-filter", "json"] }   # floor: RUSTSEC-2025-0055

[dev-dependencies]
proptest = "1"

[lints.clippy]
all = { level = "warn", priority = -1 }
```

---

## `src/main.rs`

```rust
use anyhow::Context;
use axum::{routing::get, Router};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    // Structured logs; RUST_LOG controls the level via env-filter.
    tracing_subscriber::fmt().with_env_filter("info").init();

    let app = Router::new().route("/health", get(health));

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000")
        .await
        .context("binding :3000")?;

    tracing::info!("listening on :3000");
    axum::serve(listener, app).await.context("serving")?;
    Ok(())
}

async fn health() -> &'static str {
    "ok"
}
```

---

## Notes

- **Verify versions**: the numbers here (axum 0.8, sqlx 0.9, reqwest 0.13, tower-http 0.7, …) drift quickly. Check crates.io before use, and keep the floors above (RustSec table in `crate-decision-map.md`).
- `serde = "1"` — `2.0` is under discussion, not published.
- `default-features = false` keeps the feature set explicit. reqwest 0.13 already defaults to rustls, so here it only drops `http2`, `charset` and `system-proxy` (add `http2` back if the upstream needs it); sqlx 0.9's defaults are `any`, `macros`, `migrate` and `json` (no TLS), so add `migrate` back if you call `sqlx::migrate!`.
- reqwest 0.13's `rustls` feature uses the `aws-lc-rs` crypto provider (C code, needs a C toolchain); sqlx's `tls-rustls-ring-webpki` uses `ring` (`tls-rustls` is a backwards-compatible alias of it).
- Enable one sqlx database driver (`postgres` here); adding all drivers bloats compile time.
- This is a binary, so errors use `anyhow`. A reusable library crate would define `thiserror` enums instead.
