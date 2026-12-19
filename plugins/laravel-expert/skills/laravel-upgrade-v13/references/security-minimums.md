---
name: security-minimums
description: Patched minimum versions for Laravel, Livewire and first-party packages (advisories published up to 2026-12-12)
when-to-use: Set composer constraints, audit an existing app, or answer "which version is safe"
keywords: security, advisory, GHSA, patched, minimum, composer audit
---

# Patched Minimums (checked 2026-12-12)

"Latest stable" is not a safe floor: pin the **patched minimum** below, then run `composer audit`.
Source of truth: the `Security` tab of each repository (links in the table).

## Framework

| Line | Latest | Patched minimum | Why |
|------|--------|-----------------|-----|
| Laravel 13 | 13.46.0 | **`^13.46`** | Fixes everything listed below |
| Laravel 12 | 12.77.0 | **`^12.77`** | Operator injection fix landed in 12.77.0; the rest in 12.76.0 |

```bash
composer require "laravel/framework:^13.46"   # L12 apps: ^12.77
composer audit
```

Selected advisories (the list is not exhaustive; the floor above covers every published one at the check date):

| Fixed in (L13 / L12) | Advisory | Impact |
|----------------------|----------|--------|
| 13.29.0 / 12.68.0 | [GHSA-f9x3-7vq9-cph6](https://github.com/laravel/framework/security/advisories/GHSA-f9x3-7vq9-cph6) | Critical: token-based API guard auth bypass |
| 13.38.0 / 12.74.0 | [GHSA-8h64-cpq2-9h2g](https://github.com/laravel/framework/security/advisories/GHSA-8h64-cpq2-9h2g) | DoS via crafted JSON request body |
| 13.43.0 / 12.73.0 | [GHSA-cq3g-fj94-c8p3](https://github.com/laravel/framework/security/advisories/GHSA-cq3g-fj94-c8p3) | Empty array key validation bypass |
| 13.43.0 / 12.73.0 | [GHSA-6pxv-c29g-cc5h](https://github.com/laravel/framework/security/advisories/GHSA-6pxv-c29g-cc5h) | Eloquent mass-assignment guard bypass via attribute-name normalization mismatch |
| 13.44.1 / 12.74.0 | [GHSA-c25c-x5r7-2v5m](https://github.com/laravel/framework/security/advisories/GHSA-c25c-x5r7-2v5m) | Numeric validation resource exhaustion (extreme exponent) |
| 13.45.0 / 12.75.0 | [GHSA-jrc9-gpx2-4p3r](https://github.com/laravel/framework/security/advisories/GHSA-jrc9-gpx2-4p3r), [GHSA-c7rh-m4h3-jw44](https://github.com/laravel/framework/security/advisories/GHSA-c7rh-m4h3-jw44), [GHSA-w89r-9vfr-qfrm](https://github.com/laravel/framework/security/advisories/GHSA-w89r-9vfr-qfrm) | `distinct` rule DoS and bypasses (invalid UTF-8 keys, empty keys) |
| 13.45.0 (affects > 13.19.0) | [GHSA-hr84-34m6-4g4j](https://github.com/laravel/framework/security/advisories/GHSA-hr84-34m6-4g4j) | IP spoofing |
| 13.46.0 / 12.76.0 | [GHSA-584h-q53v-xhgf](https://github.com/laravel/framework/security/advisories/GHSA-584h-q53v-xhgf), [GHSA-mgcq-m6gm-6rf9](https://github.com/laravel/framework/security/advisories/GHSA-mgcq-m6gm-6rf9), [GHSA-ghf7-h74p-xxrm](https://github.com/laravel/framework/security/advisories/GHSA-ghf7-h74p-xxrm) | Unvalidated `X-Forwarded-Prefix` from trusted proxies: URL injection in generated URLs and password-reset mail, HTML injection in Vite tags |
| 13.46.0 / 12.76.0 | [GHSA-fm9p-5jp3-v552](https://github.com/laravel/framework/security/advisories/GHSA-fm9p-5jp3-v552) | Open redirect bypass in `RedirectResponse::enforceSameOrigin()` (backslash URL parser mismatch) |
| 13.46.0 / 12.76.0 | [GHSA-95r9-r7qm-3h5q](https://github.com/laravel/framework/security/advisories/GHSA-95r9-r7qm-3h5q) | Memory exhaustion via placeholders in wildcard array keys in validation messages |
| 13.46.0 / 12.77.0 | [GHSA-4829-mfp9-g3rr](https://github.com/laravel/framework/security/advisories/GHSA-4829-mfp9-g3rr) | Operator injection in the short form of `whereRelation()`, `wherePivot()`, `whereNot()` (user input read as the operator; logic bypass) |

### Behavior changes that come with the fixes

- **13.43.0 / 12.72.0**: the `email` rule rejects addresses longer than 254 characters, the RFC 5321 limit ([laravel/framework#62347](https://github.com/laravel/framework/pull/62347)). Re-test registration/import flows that accept long addresses.
- **13.46.0 / 12.77.0**: before the fix, request input passed as the value of `whereRelation('rel', 'col', $input)`, `wherePivot('col', $input)` or `whereNot('col', $input)` landed in the operator slot: `<>` or `!=` turned the condition into `IS NOT NULL` (for `whereNot()`, `NOT ... IS NOT NULL`), so the filter no longer matched what the caller intended (a logic bypass, not SQL injection: the value stays bound). The short form now always compares with `=` (13.x [#62805](https://github.com/laravel/framework/pull/62805), 12.x backport [#62883](https://github.com/laravel/framework/pull/62883); related null-operator fix [#62807](https://github.com/laravel/framework/pull/62807); advisory: [GHSA-4829-mfp9-g3rr](https://github.com/laravel/framework/security/advisories/GHSA-4829-mfp9-g3rr)). Pass the operator explicitly when you need one, and never let request input choose the operator or the column of a `where*` call: allowlist both.
- **13.46.0 / 12.76.0**: `X-Forwarded-Prefix` sent by a trusted proxy is now validated as a path (a missing leading `/` is added, malformed values such as `.example.com` or `//example.com` are neutralised, [#62810](https://github.com/laravel/framework/pull/62810)); a well-formed path is still trusted. Still list your real proxies in `trustProxies(at: [...])` instead of `'*'` in production.
- **13.46.0**: the `dimensions` rule needs SVG to be explicitly allowed ([#62715](https://github.com/laravel/framework/pull/62715)).

## Livewire

| Line | Patched minimum | Advisory |
|------|-----------------|----------|
| 4.x | **`^4.4.12`** | [GHSA-mhf7-xp6r-6qrc](https://github.com/livewire/livewire/security/advisories/GHSA-mhf7-xp6r-6qrc) (`#[Authorize]` bypass, fixed 4.4.8), [GHSA-vw9g-2c4c-g767](https://github.com/livewire/livewire/security/advisories/GHSA-vw9g-2c4c-g767) (persistent middleware bypass via `Host`, fixed 4.4.9); 4.4.11 and 4.4.12 ship further security fixes ([releases](https://github.com/livewire/livewire/releases)) |
| 3.x | `^3.8.14` | [GHSA-vw9g-2c4c-g767](https://github.com/livewire/livewire/security/advisories/GHSA-vw9g-2c4c-g767) fixed 3.8.12; 3.8.13 and 3.8.14 ship further security fixes |

After deploying a Livewire update, refresh already-open pages (stated in the 4.4.12 release notes).

## First-party packages

| Package | Patched minimum | Latest (2026-12-12) | Advisory |
|---------|-----------------|---------------------|----------|
| `laravel/reverb` | `^1.14` | 1.15.0 | [client events bypass channel membership](https://github.com/laravel/reverb/security/advisories/GHSA-qg34-wrrv-xfp2), [unbounded subscriptions](https://github.com/laravel/reverb/security/advisories/GHSA-86r2-wh6c-62v8), [unencodable client event stops every node in scaling mode](https://github.com/laravel/reverb/security/advisories/GHSA-7h55-x58f-7jm7) |
| `laravel/cashier` | `^16.12` | 16.12.0 | [open redirect](https://github.com/laravel/cashier-stripe/security/advisories/GHSA-86h9-vm62-7h7r), [reflected XSS on payment page](https://github.com/laravel/cashier-stripe/security/advisories/GHSA-c83w-mrj7-5q4x) |
| `laravel/fortify` | `^1.45` | 1.45.0 | [login throttle bypass via collation-ignored characters](https://github.com/laravel/fortify/security/advisories/GHSA-j2hx-42rj-gx4f), [login timing reveals registered emails](https://github.com/laravel/fortify/security/advisories/GHSA-72pr-vgpx-x986) |
| `laravel/telescope` | `^5.27` | check Packagist | [stored XSS in mail preview, affects <= 5.26.0](https://github.com/laravel/telescope/security/advisories/GHSA-cqc6-hp58-jgfx) |
| `laravel/pulse` | `^1.12` | check Packagist | [dashboard middleware alias not re-applied to Livewire card updates](https://github.com/laravel/pulse/security/advisories/GHSA-4gv4-gq23-v77p) |
| `laravel/octane` | `^2.27` | 2.27.0 | [insecure deserialization](https://github.com/laravel/octane/security/advisories/GHSA-rhrq-r488-9v9h), [Swoole static files outside public dir](https://github.com/laravel/octane/security/advisories/GHSA-g244-w449-jcx7), [request headers spoof `REMOTE_ADDR`/HTTPS](https://github.com/laravel/octane/security/advisories/GHSA-jvh6-jxf4-w87j) |
| `laravel/ai` | `^1.3` | 1.6.0 | [remote attachment size](https://github.com/laravel/ai/security/advisories/GHSA-5f33-rwrf-x7hf), [SSRF via client-supplied file URLs](https://github.com/laravel/ai/security/advisories/GHSA-6qhr-3g93-pxhw) |
| `laravel/mcp` | `^1.2.1` | 1.4.0 | [MCP client follows redirects (SSRF)](https://github.com/laravel/mcp/security/advisories/GHSA-xm6v-m5jf-fqcc) |
| `laravel/boost` | `^2.6` | 2.11.1 | [read-only SQL gate bypass](https://github.com/laravel/boost/security/advisories/GHSA-wfwj-59cq-jf3f) |
| `laravel/passport` | `^13.7.1` | 13.13.0 | [TokenGuard authenticates unrelated user for client-credentials tokens](https://github.com/laravel/passport/security/advisories/GHSA-349c-2h2f-mxf6) |

No published advisory at the check date for `laravel/sanctum`, `laravel/scout`, `laravel/horizon`, `laravel/cashier-paddle`, `laravel/socialite`, `laravel/pennant`, `inertiajs/inertia-laravel`, `spatie/laravel-permission`, `stripe/stripe-php`.

## PHP support

Laravel 13 supports PHP **8.3 to 8.6**; Laravel 12 supports 8.2 to 8.5 ([official support policy](https://laravel.com/docs/13.x/releases#support-policy)). The 13.x `composer.json` requires `php: ^8.3` and ships `symfony/polyfill-php86`.

PHP 8.6.0 is GA (2026-11-19, [release page](https://www.php.net/releases/8.6/en.php)). Patched PHP levels released the same day ([active releases](https://www.php.net/releases/active.php)): 8.2.36, 8.3.37, 8.4.28, 8.5.13, 8.6.0; those releases carry security fixes (see the changelog of each release). PHP 8.2 security support ends 2026-12-31 ([supported versions](https://www.php.net/supported-versions.php)). PHP 8.6 changes the session defaults (`session.use_strict_mode=1`, `session.cookie_httponly=1`, `session.cookie_samesite="Lax"`), so custom session handlers need `validateId()` and `create_sid()` ([migration guide](https://www.php.net/manual/en/migration86.incompatible.php)). Facts relayed from the fix-php agent, whose notes are in `plugins/php-expert`.
